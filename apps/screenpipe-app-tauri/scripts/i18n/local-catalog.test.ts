// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { expect, test } from "bun:test";
import { localCatalog } from "./local-catalog.mjs";
import { validateCatalog } from "./validate.mjs";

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
