// Run: node --test scripts/validate-skills.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { validate, parseFrontmatter } from "./validate-skills.mjs";

function fixture({ skills = { demo: '---\nname: demo\ndescription: "Demo skill. Use when testing."\n---\n# Demo\n' }, version = "1.0.0", cursorVersion = version } = {}) {
  const root = mkdtempSync(path.join(tmpdir(), "skills-"));
  for (const [id, body] of Object.entries(skills)) {
    mkdirSync(path.join(root, "skills", id, "references"), { recursive: true });
    if (body !== null) writeFileSync(path.join(root, "skills", id, "SKILL.md"), body);
  }
  for (const dir of [".claude-plugin", ".cursor-plugin", ".antigravity-plugin"]) mkdirSync(path.join(root, dir));
  writeFileSync(path.join(root, "server.json"), JSON.stringify({ version }));
  writeFileSync(path.join(root, ".claude-plugin/plugin.json"), JSON.stringify({ version }));
  writeFileSync(path.join(root, ".cursor-plugin/plugin.json"), JSON.stringify({ version: cursorVersion, skills: ["./skills"] }));
  writeFileSync(path.join(root, ".antigravity-plugin/plugin.json"), JSON.stringify({ version }));
  writeFileSync(path.join(root, "gemini-extension.json"), JSON.stringify({ version }));
  return root;
}

const run = (opts) => { const root = fixture(opts); try { return validate(root).errors; } finally { rmSync(root, { recursive: true, force: true }); } };

test("accepts a valid repo with any number of skills and extra frontmatter keys", () => {
  assert.deepEqual(run({ skills: {
    a: '---\nname: a\ndescription: "A."\n---\n',
    b: "---\nname: b\ndescription: Plain unquoted text.\ndisable-model-invocation: true\nargument-hint: \"<goal>\"\n---\n",
  } }), []);
});

test("flags client-qualified tool names with file and line", () => {
  const errors = run({ skills: { a: '---\nname: a\ndescription: "A."\n---\nUse `mcp__claude_ai_Apollo_MCP__apollo_people_match`.\n' } });
  assert.equal(errors.length, 1);
  assert.match(errors[0], /^skills\/a\/SKILL\.md:5: 'mcp__claude_ai_Apollo_MCP__apollo_people_match'/);
});

test("flags run_dedupe", () => {
  assert.match(run({ skills: { a: '---\nname: a\ndescription: "A."\n---\nSet `run_dedupe: true`.\n' } })[0], /run_dedupe/);
});

test("flags name mismatch, missing frontmatter and missing SKILL.md", () => {
  const errors = run({ skills: { a: '---\nname: other\ndescription: "A."\n---\n', b: "# no frontmatter\n", c: null } });
  assert.equal(errors.length, 3);
  assert.ok(errors.some((e) => /name 'other' must match directory 'a'/.test(e)));
  assert.ok(errors.some((e) => /skills\/b\/SKILL\.md: missing frontmatter/.test(e)));
  assert.ok(errors.some((e) => /skills\/c: missing SKILL\.md/.test(e)));
});

test("flags manifest version drift", () => {
  const errors = run({ cursorVersion: "0.9.0" });
  assert.deepEqual(errors, [".cursor-plugin/plugin.json: version 0.9.0 must match server.json 1.0.0"]);
});

test("does not ban client commands or the word eval in skill text", () => {
  assert.deepEqual(run({ skills: { a: '---\nname: a\ndescription: "A."\n---\nRun `/apollo:prospect` or `/plugin install`; see evals.\n' } }), []);
});

test("parseFrontmatter handles quoted and unquoted values", () => {
  assert.deepEqual(parseFrontmatter('---\nname: x\ndescription: "a: b"\n---\n'), { name: "x", description: "a: b" });
  assert.equal(parseFrontmatter("no frontmatter"), null);
});
