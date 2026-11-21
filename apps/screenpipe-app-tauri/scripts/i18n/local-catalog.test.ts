// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { expect, test } from "bun:test";
import { localCatalog } from "./local-catalog.mjs";
import { validateCatalog } from "./validate.mjs";
import zhCN from "./catalogs/zh-CN.json";

test("本地词表只使用真实 source ID，保留富文本并对整条缺译回退", () => {
  const source = {
    collectorId: [{ i: 1, t: "SettingsIcon" }, "Settings"],
    incomplete: ["Settings", "Missing"],
    placeholder: "Hello {name}",
    unchanged: "screenpipe",
    attribute: { i: 2, t: "input", d: { arl: "Settings", arb: "label-id" } },
  };
  const catalog = localCatalog(source, { Settings: "设置", "Hello {name}": "你好 {wrong}", screenpipe: "screenpipe" });
  const result = validateCatalog(source, catalog, "en", "zh-CN");
  expect(result.valid.collectorId).toEqual([{ i: 1, t: "SettingsIcon" }, "设置"]);
  expect(result.valid.attribute).toEqual({ i: 2, t: "input", d: { arl: "设置", arb: "label-id" } });
  expect(result.fallbacks.incomplete).toBe("missing_translation");
  expect(result.fallbacks.placeholder).toBe("invalid_placeholders");
  expect(catalog.unchanged).toBeUndefined();
  expect(result.translated).toBe(2);
});

test("桌面验收发现的固定文案具有离线简体中文译文", () => {
  const expected = {
    "Content filtering, PII redaction, and capture privacy": "内容过滤、个人信息脱敏与采集隐私",
    "Theme & text": "主题与文字",
    "Windows & overlays": "窗口与浮层",
    "Show activity details": "显示活动详情",
    "Hide activity details": "隐藏活动详情",
    "Reading this day’s timeline…": "正在阅读当天的时间线……",
    "Privacy processing is in progress. Recorded activity will appear as its checks finish.": "隐私处理正在进行中。已记录的活动将在检查完成后显示。",
    "No recorded activity is available yet. Start recording, then try again.": "暂无已记录的活动。请开始录制后重试。",
    "No recorded activity was found in this range. Choose another range and try again.": "此时间范围内未找到已记录的活动。请选择其他范围后重试。",
    "Recording is active, but this range does not have enough activity yet. Keep working for a moment, then try again.": "正在录制，但此时间范围内的活动还不够。请继续工作片刻后重试。",
    "There is not enough recorded activity in this range to generate a history yet.": "此时间范围内已记录的活动还不足以生成历史记录。",
    "screenpipe will keep running in the background so you can search saved history. Reopen the app to resume recording.": "screenpipe 将继续在后台运行，以便搜索已保存的历史记录。重新打开应用可恢复录制。",
  };
  const source = Object.fromEntries(Object.keys(expected).map((english, index) => [String(index), english]));
  const result = validateCatalog(source, localCatalog(source, zhCN), "en", "zh-CN");
  expect(result.translated).toBe(Object.keys(expected).length);
  expect(result.fallbacks).toEqual({});
  for (const [index, chinese] of Object.values(expected).entries()) {
    expect(result.valid[String(index)]).toBe(chinese);
  }
});
