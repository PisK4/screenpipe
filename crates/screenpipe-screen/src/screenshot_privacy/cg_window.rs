// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

//! Legacy CoreGraphics window capture for the privacy compositor's layers.
//!
//! macOS 26/27 submits a direct-capture consent request for every one-shot
//! ScreenCaptureKit window capture, so the Dock alpha mask and the restoration
//! pixels for allowed windows must not come from `SCScreenshotManager`. The
//! legacy CoreGraphics path returns the same window pixels under the already
//! granted screen-recording permission and never submits another prompt.
//!
//! `CGWindowListCreateImage` is marked unavailable in the macOS 15+ SDK but is
//! still exported by the framework. Resolve it at runtime so a future removal
//! degrades to withholding a privacy layer instead of failing to launch.

use anyhow::{anyhow, ensure};
use image::RgbaImage;
use std::ffi::c_void;

type CgImageRef = *mut c_void;
type CgContextRef = *mut c_void;
type CgColorSpaceRef = *mut c_void;

/// `CGRect` is `{ CGPoint origin; CGSize size; }`, four `CGFloat` doubles.
#[repr(C)]
#[derive(Clone, Copy, Debug, PartialEq)]
struct CgRect {
    x: f64,
    y: f64,
    width: f64,
    height: f64,
}

impl CgRect {
    /// `CGRectNull`: capture everything the window list option selects.
    const NULL: Self = Self {
        x: f64::INFINITY,
        y: f64::INFINITY,
        width: 0.0,
        height: 0.0,
    };

    fn size(width: f64, height: f64) -> Self {
        Self {
            x: 0.0,
            y: 0.0,
            width,
            height,
        }
    }
}

type WindowListCreateImage = unsafe extern "C" fn(CgRect, u32, u32, u32) -> CgImageRef;

/// `kCGWindowListOptionIncludingWindow`
const INCLUDE_WINDOW: u32 = 1 << 3;
/// `kCGWindowImageBoundsIgnoreFraming`; shadows and framing must not become
/// part of a mask or a restoration layer.
const IGNORE_FRAMING: u32 = 1 << 0;
/// `kCGImageAlphaPremultipliedLast | kCGBitmapByteOrder32Big`: premultiplied
/// RGBA, the layout the compositor blends.
const PREMULTIPLIED_RGBA: u32 = (1 << 0) | (4 << 12);
/// `kCGInterpolationMedium`
const INTERPOLATION_MEDIUM: i32 = 3;
/// Largest window layer accepted by the compositor.
const MAX_EXTENT: u32 = 16_384;
/// Darwin's `RTLD_DEFAULT`; `libc` does not export it for Apple targets.
const RTLD_DEFAULT: *mut c_void = -2_isize as *mut c_void;

#[link(name = "CoreGraphics", kind = "framework")]
extern "C" {
    fn CGImageGetWidth(image: CgImageRef) -> usize;
    fn CGImageGetHeight(image: CgImageRef) -> usize;
    fn CGImageRelease(image: CgImageRef);
    fn CGBitmapContextCreate(
        data: *mut c_void,
        width: usize,
        height: usize,
        bits_per_component: usize,
        bytes_per_row: usize,
        space: CgColorSpaceRef,
        bitmap_info: u32,
    ) -> CgContextRef;
    fn CGColorSpaceCreateDeviceRGB() -> CgColorSpaceRef;
    fn CGColorSpaceRelease(space: CgColorSpaceRef);
    fn CGContextDrawImage(context: CgContextRef, rect: CgRect, image: CgImageRef);
    fn CGContextSetInterpolationQuality(context: CgContextRef, quality: i32);
    fn CGContextRelease(context: CgContextRef);
}

/// The obsoleted symbol is resolved once per process. A missing symbol keeps
/// every privacy layer withheld rather than opening a consent-requesting path.
fn window_list_create_image() -> Option<WindowListCreateImage> {
    static SYMBOL: std::sync::OnceLock<Option<WindowListCreateImage>> = std::sync::OnceLock::new();
    *SYMBOL.get_or_init(|| {
        let symbol = unsafe {
            libc::dlsym(
                RTLD_DEFAULT,
                b"CGWindowListCreateImage\0".as_ptr() as *const libc::c_char,
            )
        };
        if symbol.is_null() {
            tracing::warn!(
                "legacy CoreGraphics window capture is unavailable; privacy layers will be withheld"
            );
            return None;
        }
        Some(unsafe { std::mem::transmute::<*mut c_void, WindowListCreateImage>(symbol) })
    })
}

fn target_extent(width: u32, height: u32) -> anyhow::Result<(usize, usize)> {
    ensure!(
        width > 0 && height > 0 && width <= MAX_EXTENT && height <= MAX_EXTENT,
        "invalid privacy layer dimensions {width}x{height}"
    );
    Ok((width as usize, height as usize))
}

/// Capture one window at the requested output size.
///
/// The result is premultiplied RGBA in top-down memory order, matching the
/// compositor's masks (`paint_black_coverage`) and restoration layers
/// (`overlay_redacted`). Errors leave the caller with its safe fallback: a
/// withheld frame for Dock coverage, the black mask for restoration.
pub(super) fn capture_window_rgba(
    window_id: u32,
    width: u32,
    height: u32,
) -> anyhow::Result<RgbaImage> {
    let (width, height) = target_extent(width, height)?;
    ensure!(window_id != 0, "invalid window identifier");
    let create = window_list_create_image()
        .ok_or_else(|| anyhow!("legacy CoreGraphics window capture unavailable"))?;
    // Every CoreGraphics object is released explicitly on each exit path; the
    // pixel buffer stays owned by this function until it becomes an image.
    let image = unsafe { create(CgRect::NULL, INCLUDE_WINDOW, window_id, IGNORE_FRAMING) };
    ensure!(!image.is_null(), "window capture returned no pixels");
    if unsafe { CGImageGetWidth(image) } == 0 || unsafe { CGImageGetHeight(image) } == 0 {
        unsafe { CGImageRelease(image) };
        return Err(anyhow!("window capture has no extent"));
    }
    let space = unsafe { CGColorSpaceCreateDeviceRGB() };
    if space.is_null() {
        unsafe { CGImageRelease(image) };
        return Err(anyhow!("window capture color space unavailable"));
    }
    let bytes_per_row = width * 4;
    let mut buffer = vec![0_u8; bytes_per_row * height];
    let context = unsafe {
        CGBitmapContextCreate(
            buffer.as_mut_ptr() as *mut c_void,
            width,
            height,
            8,
            bytes_per_row,
            space,
            PREMULTIPLIED_RGBA,
        )
    };
    if context.is_null() {
        unsafe {
            CGColorSpaceRelease(space);
            CGImageRelease(image);
        }
        return Err(anyhow!("window capture bitmap context unavailable"));
    }
    unsafe {
        CGContextSetInterpolationQuality(context, INTERPOLATION_MEDIUM);
        CGContextDrawImage(context, CgRect::size(width as f64, height as f64), image);
        CGContextRelease(context);
        CGColorSpaceRelease(space);
        CGImageRelease(image);
    }
    // The vec allocation is never reallocated while CoreGraphics draws into it.
    RgbaImage::from_raw(width as u32, height as u32, buffer)
        .ok_or_else(|| anyhow!("window capture buffer size mismatch"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn target_extent_rejects_degenerate_and_oversized_layers() {
        assert_eq!(target_extent(2, 3).unwrap(), (2, 3));
        assert!(target_extent(0, 3).is_err());
        assert!(target_extent(2, 0).is_err());
        assert!(target_extent(MAX_EXTENT, MAX_EXTENT).is_ok());
        assert!(target_extent(MAX_EXTENT + 1, 1).is_err());
        assert!(target_extent(1, MAX_EXTENT + 1).is_err());
    }

    #[test]
    fn core_graphics_option_values_match_the_framework_constants() {
        // Values are part of the CoreGraphics ABI; a wrong flag silently
        // captures shadows, framing or a different window set.
        assert_eq!(INCLUDE_WINDOW, 8);
        assert_eq!(IGNORE_FRAMING, 1);
        assert_eq!(PREMULTIPLIED_RGBA, 16_385);
        assert!(CgRect::NULL.x.is_infinite() && CgRect::NULL.width == 0.0);
        assert_eq!(
            CgRect::size(4.0, 2.0),
            CgRect {
                x: 0.0,
                y: 0.0,
                width: 4.0,
                height: 2.0
            }
        );
    }
}
