// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com
import { defineConfig, mergeConfig } from "../../apps/screenpipe-app-tauri/node_modules/vitest/dist/config.js";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import base from "../../apps/screenpipe-app-tauri/vitest.config";

const app = resolve(__dirname, "../../apps/screenpipe-app-tauri");
const evidence = resolve(__dirname, "evidence");
const requireFromApp = createRequire(resolve(app, "package.json"));
const config = mergeConfig(base, defineConfig({
  root: app,
  resolve: { alias: {
    vitest: resolve(requireFromApp.resolve("vitest/package.json"), "../dist/index.js"),
    react: resolve(app, "node_modules/react"),
    "@testing-library/react": requireFromApp.resolve("@testing-library/react"),
  } },
  test: { poolOptions: { threads: { singleThread: true } } },
}));
// mergeConfig 对 include 会拼接；明确替换以免误跑全量。
config.test!.include = [`${evidence}/composio-no-account.red.test.tsx`, `${evidence}/pipe-account-retirement.red.test.ts`];
export default config;
