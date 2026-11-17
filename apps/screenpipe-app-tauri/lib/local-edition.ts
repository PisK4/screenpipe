// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

// 由 Next 配置从同一个 Rust 构建开关派生，运行时不依赖启动 shell。
export const LOCAL_EDITION = process.env.NEXT_PUBLIC_SCREENPIPE_LOCAL_EDITION === "true";
