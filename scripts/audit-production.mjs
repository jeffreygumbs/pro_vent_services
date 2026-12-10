import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const tempDir = mkdtempSync(path.join(tmpdir(), "provent-production-audit-"));

function run(command, args) {
  const result = spawnSync(command, args, { cwd: tempDir, stdio: "inherit" });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed with exit code ${result.status}`);
  }
}

try {
  copyFileSync("package.json", path.join(tempDir, "package.json"));
  copyFileSync("bun.lock", path.join(tempDir, "bun.lock"));

  const packagePath = path.join(tempDir, "package.json");
  const packageJson = JSON.parse(readFileSync(packagePath, "utf8"));
  delete packageJson.devDependencies;
  writeFileSync(packagePath, `${JSON.stringify(packageJson, null, 2)}\n`);

  run("bun", ["install", "--ignore-scripts"]);
  run("bun", ["audit"]);
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
