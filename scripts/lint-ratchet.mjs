import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const baselinePath = join(
  repositoryRoot,
  "scripts",
  "lint-warning-baseline.json",
);
const baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
const mode = process.argv[2];
const requestedTarget = process.argv[3];

if (mode !== "standard" && mode !== "agent") {
  console.error(
    "Usage: node scripts/lint-ratchet.mjs <standard|agent> [target]",
  );
  process.exit(2);
}

const modeBaseline = baseline[mode];
const targets = requestedTarget ? [requestedTarget] : Object.keys(modeBaseline);
const failures = [];
const summaries = [];

for (const target of targets) {
  const allowedByRule = modeBaseline[target];
  if (!allowedByRule) {
    failures.push(`${target}: no ${mode} warning baseline exists`);
    continue;
  }

  const eslintExecutable =
    process.platform === "win32" ? "eslint.cmd" : "eslint";
  const executable = join(
    repositoryRoot,
    target,
    "node_modules",
    ".bin",
    eslintExecutable,
  );
  const result = spawnSync(executable, [".", "--format", "json"], {
    cwd: join(repositoryRoot, target),
    encoding: "utf8",
    env: {
      ...process.env,
      ...(mode === "agent" ? { ESLINT_AGENT_RULES: "1" } : {}),
    },
    maxBuffer: 64 * 1024 * 1024,
  });

  if (result.error) {
    failures.push(`${target}: ${result.error.message}`);
    continue;
  }

  if (result.status !== 0 && result.status !== 1) {
    failures.push(
      `${target}: ESLint exited with ${result.status}${result.stderr ? ` (${result.stderr.trim()})` : ""}`,
    );
    continue;
  }

  let report;
  try {
    report = JSON.parse(result.stdout);
  } catch {
    failures.push(
      `${target}: ESLint did not return JSON${result.stderr ? ` (${result.stderr.trim()})` : ""}`,
    );
    continue;
  }

  const messages = report.flatMap((file) => file.messages);
  const fatalMessages = messages.filter(
    (message) => message.fatal || message.ruleId === null,
  );
  if (fatalMessages.length > 0) {
    failures.push(`${target}: ${fatalMessages.length} fatal lint message(s)`);
  }

  const actualByRule = Object.create(null);
  for (const message of messages) {
    const rule = message.ruleId ?? "<unattributed>";
    actualByRule[rule] = (actualByRule[rule] ?? 0) + 1;
  }

  const allRules = new Set([
    ...Object.keys(allowedByRule),
    ...Object.keys(actualByRule),
  ]);
  for (const rule of [...allRules].sort()) {
    const actual = actualByRule[rule] ?? 0;
    const allowed = allowedByRule[rule] ?? 0;
    if (actual > allowed) {
      failures.push(
        `${target}: ${rule} increased from ${allowed} to ${actual}`,
      );
    }
  }

  const actualTotal = Object.values(actualByRule).reduce(
    (total, count) => total + count,
    0,
  );
  const allowedTotal = Object.values(allowedByRule).reduce(
    (total, count) => total + count,
    0,
  );
  summaries.push(`${target} ${actualTotal}/${allowedTotal}`);
}

if (failures.length > 0) {
  console.error(`Lint warning ratchet failed (${mode}):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Lint warning ratchet passed (${mode}): ${summaries.join(", ")}`);
