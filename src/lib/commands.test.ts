import assert from "node:assert/strict";
import { test } from "node:test";
import { complete, help, list, run } from "./commands.ts";

test("every command shown in help works", () => {
  for (const { items } of help)
    for (const [command] of items) assert.ok(run(command) && !run(command)!.error, command);
});

test("input is trimmed, case and spacing insensitive", () => {
  assert.equal(run("  BUILD    App ")!.output?.view, "apps");
});

test("folders: cd, ls, cat", () => {
  assert.equal(run("cd apps")!.cwd, "~/apps");
  assert.equal(run("cd ..", "~/apps")!.cwd, "~");
  assert.equal(run("cd ../../..", "~/apps")!.cwd, "~");
  assert.equal(run("cd ~/design", "~/apps")!.cwd, "~/design");
  assert.equal(run("cd nowhere")!.error, true);
  assert.equal(run("cat websites.md", "~/apps")!.error, undefined);
  assert.equal(run("cat apps/websites.md")!.output?.view, "file");
  assert.equal(run("cat apps")!.error, true);
  for (const entry of list("~").filter((e) => e.dir))
    for (const file of list(`~/${entry.name}`)) assert.ok(!run(`cat ${entry.name}/${file.name}`)!.error, file.name);
});

test("actions validate their argument", () => {
  assert.deepEqual(run("theme gold")!.action, { type: "theme", value: "gold" });
  assert.deepEqual(run("goto world")!.action, { type: "goto", value: "remote" });
  for (const bad of ["theme pink", "goto mars", "theme constructor", "goto toString", "cat __proto__"])
    assert.equal(run(bad)!.error, true, bad);
});

test("special and unknown input", () => {
  assert.equal(run("   "), null);
  assert.equal(run("sudo rm -rf /")!.error, undefined);
  assert.equal(run("sudoku")!.error, true);
  assert.equal(run("<img src=x>")!.error, true);
  assert.deepEqual(run("time", "~", new Date("2026-01-01T09:05:00Z"))!.lines, ["Nouakchott: 09:05"]);
});

test("tab completion", () => {
  assert.equal(complete("serv"), "services");
  assert.equal(complete("cd se"), "cd security");
  assert.equal(complete("cat web", "~/apps"), "cat websites.md");
  assert.equal(complete("theme b"), "theme blue");
  assert.equal(complete(""), undefined);
  assert.equal(complete("zzz"), undefined);
});
