// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import { afterAll, beforeAll, expect, test } from "bun:test";
import { cpSync, existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const repository = resolve(import.meta.dir, "..");
let fixture: string;
let environment: Record<string, string | undefined>;

beforeAll(() => {
  fixture = mkdtempSync(join(tmpdir(), "screenpipe-sdd-test-"));
  for (const directory of ["scripts", "templates"]) {
    cpSync(join(repository, ".specify", directory), join(fixture, ".specify", directory), { recursive: true });
  }
  cpSync(join(repository, ".specify/integration.json"), join(fixture, ".specify/integration.json"));
  environment = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("SPECIFY_")));
  environment.SPECIFY_INIT_DIR = fixture;
  environment.SPECIFY_FEATURE_DIRECTORY = "specs/001-smoke";
  environment.SPECIFY_FEATURE_NO_PERSIST = "1";
});

afterAll(() => {
  if (fixture) rmSync(fixture, { recursive: true, force: true });
});

function run(script: string, args: string[] = []) {
  return Bun.spawnSync(["bash", join(fixture, ".specify/scripts/bash", script), ...args], {
    cwd: fixture,
    env: environment,
  });
}

function output(script: string, args: string[] = []) {
  const result = run(script, args);
  if (result.exitCode !== 0) throw new Error(result.stderr.toString());
  return JSON.parse(result.stdout.toString());
}

test("官方脚本通过 Bash 语法检查并保留执行位", () => {
  const directory = join(repository, ".specify/scripts/bash");
  for (const name of readdirSync(directory).filter((name) => name.endsWith(".sh"))) {
    const path = join(directory, name);
    expect(Bun.spawnSync(["bash", "-n", path]).exitCode).toBe(0);
    expect(statSync(path).mode & 0o111).not.toBe(0);
  }
});

test("官方模板解析器选中项目的三份覆盖模板", () => {
  for (const name of ["spec-template", "plan-template", "tasks-template"]) {
    const result = output("resolve-template.sh", [name, "--json"]);
    expect(result.TEMPLATE_NAME).toBe(name);
    expect(result.TEMPLATE_CONTENT).toBe(readFileSync(join(fixture, ".specify/templates/overrides", `${name}.md`), "utf8"));
  }
});

test("隔离 feature 完成 spec→plan→tasks 前置链路且不覆盖已有计划", () => {
  const feature = join(fixture, "specs/001-smoke");
  mkdirSync(feature, { recursive: true });
  const spec = output("resolve-template.sh", ["spec-template", "--json"]);
  writeFileSync(join(feature, "spec.md"), spec.TEMPLATE_CONTENT);

  const missingPlan = run("setup-tasks.sh", ["--json"]);
  expect(missingPlan.exitCode).toBe(1);
  expect(missingPlan.stderr.toString()).toContain("plan.md not found");

  const plan = output("setup-plan.sh", ["--json"]);
  expect(plan.FEATURE_DIR).toBe(feature);
  expect(plan.FEATURE_SPEC).toBe(join(feature, "spec.md"));
  expect(readFileSync(plan.IMPL_PLAN, "utf8")).toBe(readFileSync(join(fixture, ".specify/templates/overrides/plan-template.md"), "utf8"));

  const retainedPlan = "# 已审阅的计划\n\n保留实现中的决策。\n";
  writeFileSync(plan.IMPL_PLAN, retainedPlan);
  output("setup-plan.sh", ["--json"]);
  expect(readFileSync(plan.IMPL_PLAN, "utf8")).toBe(retainedPlan);

  const tasks = output("setup-tasks.sh", ["--json"]);
  expect(tasks.FEATURE_DIR).toBe(feature);
  expect(tasks.TASKS_TEMPLATE).toBe(join(fixture, ".specify/templates/overrides/tasks-template.md"));
  expect(tasks.TASKS_TEMPLATE_CONTENT).toBe(readFileSync(tasks.TASKS_TEMPLATE, "utf8"));

  const missingTasks = run("check-prerequisites.sh", ["--json", "--require-spec", "--require-tasks"]);
  expect(missingTasks.exitCode).toBe(1);
  expect(missingTasks.stderr.toString()).toContain("tasks.md not found");
  writeFileSync(join(feature, "tasks.md"), "# Tasks\n\n- [ ] T001 核验 smoke fixture。\n");
  const ready = output("check-prerequisites.sh", ["--json", "--require-spec", "--require-tasks", "--include-tasks"]);
  expect(ready.AVAILABLE_DOCS).toContain("tasks.md");
  expect(output("check-prerequisites.sh", ["--paths-only", "--json"]).REPO_ROOT).toBe(fixture);
  expect(existsSync(join(fixture, ".specify/feature.json"))).toBe(false);
});
