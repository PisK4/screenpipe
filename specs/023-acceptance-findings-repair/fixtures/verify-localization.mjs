// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import assert from "node:assert/strict";
import fs from "node:fs";
import { digest, verifySnapshot } from "../../../apps/screenpipe-app-tauri/scripts/i18n/prepare.mjs";

const app = new URL("../../../apps/screenpipe-app-tauri/", import.meta.url);
const read = (file) => JSON.parse(fs.readFileSync(new URL(file, app), "utf8"));
const source = read(".localization/source/en.json");
const native = read(".localization/native/en.json");
const snapshot = verifySnapshot(read("lib/i18n/generated.json"));
const dictionary = read("scripts/i18n/catalogs/zh-CN.json");
const targets = [
  "Theme & text",
  "Windows & overlays",
  "Content filtering, PII redaction, and capture privacy",
  "Show activity details",
  "Hide activity details",
  "Reading this day’s timeline…",
  "Privacy processing is in progress. Recorded activity will appear as its checks finish.",
  "No recorded activity is available yet. Start recording, then try again.",
  "No recorded activity was found in this range. Choose another range and try again.",
  "Recording is active, but this range does not have enough activity yet. Keep working for a moment, then try again.",
  "There is not enough recorded activity in this range to generate a history yet.",
];

// 检查真实 collector 与构建产物，避免只有词表有译文、调用路径却从未提取。
const checked = targets.map((english) => {
  const ids = Object.entries(source)
    .filter(([, value]) => JSON.stringify(value).includes(english))
    .map(([id]) => id);
  assert(ids.length > 0, `未提取：${english}`);
  assert.equal(typeof dictionary[english], "string");
  const translations = ids.map((id) => snapshot.translations["zh-CN"][id]);
  for (const value of translations) {
    assert(JSON.stringify(value ?? null).includes(dictionary[english]), `缺译：${english}`);
  }
  return { english, ids, translations };
});

const english = "screenpipe will keep running in the background so you can search saved history. Reopen the app to resume recording.";
const id = digest(english).slice(0, 16);
assert.equal(native[id], english);
assert.equal(snapshot.native["zh-CN"][id], dictionary[english]);
checked.push({ english, ids: [id], translations: [snapshot.native["zh-CN"][id]] });
const result = {
  snapshotRevision: snapshot.revision,
  coverage: snapshot.coverage["zh-CN"],
  checked,
};
fs.writeFileSync(new URL("../evidence/localization-check.json", import.meta.url), JSON.stringify(result, null, 2) + "\n");
console.log(JSON.stringify({ checked: checked.length, coverage: result.coverage }));
