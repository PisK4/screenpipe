// screenpipe — AI that knows everything you've seen, said, or heard
// https://screenpipe.com

import {
  mkdtempSync,
  mkdirSync,
  existsSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
import { E2E_DATA_DIR } from "../../../../apps/screenpipe-app-tauri/e2e/helpers/app-launcher.js";
import {
  openHomeWindow,
  waitForAppReady,
} from "../../../../apps/screenpipe-app-tauri/e2e/helpers/test-utils.js";
import { invoke } from "../../../../apps/screenpipe-app-tauri/e2e/helpers/tauri.js";

type SkillRecord = { name: string; path: string };
describe("SDD 007 local skill management", function () {
  this.timeout(180_000);

  before(async () => {
    await waitForAppReady();
    await openHomeWindow();
  });

  it("lets local commands manage a skill with legacy organization metadata", async () => {
    const fixture = mkdtempSync(join(E2E_DATA_DIR, "sdd007-local-skill-"));
    const source = join(fixture, "screenpipe-team-local");
    mkdirSync(source);
    const skillText =
      "---\nname: screenpipe-team-local\ndescription: local fixture\n---\n\n<!-- screenpipe-managed-team-skill artifact_id=legacy version=1 -->\n";
    const markerText = '{"artifact_id":"legacy","version":1}';
    writeFileSync(join(source, "SKILL.md"), skillText);
    writeFileSync(join(source, ".screenpipe-managed.json"), markerText);

    try {
      const imported = await invoke<SkillRecord>("import_skill", {
        sourcePath: source,
      });
      expect(imported.ok).toBe(true);
      expect(imported.value?.name).toBe("screenpipe-team-local");
      const installedPath = imported.value!.path;
      expect(readFileSync(join(installedPath, "SKILL.md"), "utf8")).toBe(
        skillText,
      );
      expect(
        readFileSync(join(installedPath, ".screenpipe-managed.json"), "utf8"),
      ).toBe(markerText);

      const listed = await invoke<SkillRecord[]>("list_imported_skills");
      expect(listed.ok).toBe(true);
      expect(
        listed.value?.some((skill) => skill.name === "screenpipe-team-local"),
      ).toBe(true);

      const removed = await invoke("remove_imported_skill", {
        name: "screenpipe-team-local",
      });
      expect(removed.ok).toBe(true);
      expect(readFileSync(join(source, "SKILL.md"), "utf8")).toBe(skillText);
      expect(readFileSync(join(source, ".screenpipe-managed.json"), "utf8")).toBe(
        markerText,
      );
      expect(existsSync(installedPath)).toBe(false);
      const afterRemoval = await invoke<SkillRecord[]>("list_imported_skills");
      expect(afterRemoval.ok).toBe(true);
      expect(
        afterRemoval.value?.some((skill) => skill.name === "screenpipe-team-local"),
      ).toBe(false);
    } finally {
      rmSync(fixture, { recursive: true, force: true });
    }
  });

  it("keeps built-in skill names reserved", async () => {
    const fixture = mkdtempSync(join(E2E_DATA_DIR, "sdd007-reserved-skill-"));
    const source = join(fixture, "screenpipe-api");
    mkdirSync(source);
    writeFileSync(join(source, "SKILL.md"), "---\nname: screenpipe-api\n---\n");
    try {
      let error = "";
      try {
        const imported = await invoke<SkillRecord>("import_skill", {
          sourcePath: source,
        });
        error = imported.error ?? "";
      } catch (cause) {
        error = String(cause);
      }
      assert.match(error, /reserved screenpipe skill name/);
    } finally {
      rmSync(fixture, { recursive: true, force: true });
    }
  });
});
