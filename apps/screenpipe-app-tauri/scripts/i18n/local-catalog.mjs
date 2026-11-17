// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { isDeepStrictEqual } from "node:util";

// 只替换真实 collector 文案的文本，结构、变量和用户内容不进入词表。
export function localCatalog(source, dictionary) {
  function translate(value) {
    if (typeof value === "string") {
      if (!value.trim()) return value;
      if (Object.hasOwn(dictionary, value)) return dictionary[value];
      throw new Error("missing_translation");
    }
    if (Array.isArray(value)) return value.map(translate);
    if (!value || typeof value !== "object") return value;
    const result = { ...value };
    if (Object.hasOwn(value, "c")) result.c = translate(value.c);
    if (value.d) {
      result.d = { ...value.d };
      for (const key of ["pl", "ti", "alt", "arl"]) {
        if (typeof value.d[key] === "string") result.d[key] = translate(value.d[key]);
      }
      if (value.d.b) result.d.b = Object.fromEntries(Object.entries(value.d.b).map(([key, branch]) => [key, translate(branch)]));
    }
    return result;
  }
  const catalog = {};
  for (const [id, message] of Object.entries(source)) {
    try {
      const translated = translate(message);
      if (!isDeepStrictEqual(message, translated)) catalog[id] = translated;
    } catch (error) {
      if (error.message !== "missing_translation") throw error;
    }
  }
  return catalog;
}
