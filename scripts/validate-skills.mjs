// Dependency-free checks for the portable skills and plugin manifests.
// Run: node scripts/validate-skills.mjs [repo-root]
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MANIFESTS = [
  ".claude-plugin/plugin.json",
  ".cursor-plugin/plugin.json",
  ".antigravity-plugin/plugin.json",
  "gemini-extension.json",
];

// Patterns that break portability or reference parameters the Apollo tools do not accept.
const FORBIDDEN = [
  [/\bmcp__[A-Za-z0-9_]+/, "client-qualified tool name; use the plain Apollo tool name (e.g. apollo_people_match)"],
  [/\brun_dedupe\b/, "run_dedupe is not an Apollo contact-create parameter"],
];

export function parseFrontmatter(text) {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return null;
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (!field) continue;
    let value = field[2].trim();
    if (/^".*"$/.test(value)) {
      try { value = JSON.parse(value); } catch { /* keep raw */ }
    } else if (/^'.*'$/.test(value)) {
      value = value.slice(1, -1);
    }
    fields[field[1]] = value;
  }
  return fields;
}

function markdownFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...markdownFiles(full));
    else if (entry.name.endsWith(".md")) out.push(full);
  }
  return out;
}

export function validate(root) {
  const errors = [];
  const rel = (p) => path.relative(root, p).split(path.sep).join("/");
  const skillsDir = path.join(root, "skills");
  const skillIds = readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();

  for (const id of skillIds) {
    const skillFile = path.join(skillsDir, id, "SKILL.md");
    if (!existsSync(skillFile)) {
      errors.push(`skills/${id}: missing SKILL.md`);
      continue;
    }
    const fields = parseFrontmatter(readFileSync(skillFile, "utf8"));
    if (!fields) {
      errors.push(`skills/${id}/SKILL.md: missing frontmatter`);
      continue;
    }
    if (fields.name !== id) errors.push(`skills/${id}/SKILL.md: frontmatter name '${fields.name ?? ""}' must match directory '${id}'`);
    const description = fields.description ?? "";
    if (description.length < 1 || description.length > 1024) errors.push(`skills/${id}/SKILL.md: description must be 1-1024 characters`);
  }

  for (const file of markdownFiles(skillsDir)) {
    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, index) => {
      for (const [pattern, reason] of FORBIDDEN) {
        const hit = line.match(pattern);
        if (hit) errors.push(`${rel(file)}:${index + 1}: '${hit[0]}' - ${reason}`);
      }
    });
  }

  const readJson = (relativePath) => {
    try {
      return JSON.parse(readFileSync(path.join(root, relativePath), "utf8"));
    } catch (error) {
      errors.push(`${relativePath}: ${error.code === "ENOENT" ? "missing" : `invalid JSON (${error.message})`}`);
      return null;
    }
  };
  const server = readJson("server.json");
  for (const manifestPath of MANIFESTS) {
    const manifest = readJson(manifestPath);
    if (manifest && server && manifest.version !== server.version) {
      errors.push(`${manifestPath}: version ${manifest.version} must match server.json ${server.version}`);
    }
    for (const skillsPath of manifest?.skills ?? []) {
      const resolved = path.join(root, skillsPath);
      if (!existsSync(resolved) || !statSync(resolved).isDirectory()) errors.push(`${manifestPath}: skills path '${skillsPath}' does not exist`);
    }
  }
  return { errors, skillIds };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), ".."));
  const { errors, skillIds } = validate(root);
  if (errors.length) {
    console.error(`Skill validation failed:\n- ${errors.join("\n- ")}`);
    process.exitCode = 1;
  } else {
    console.log(`Validated ${skillIds.length} skills (${skillIds.join(", ")}) and ${MANIFESTS.length} manifests.`);
  }
}
