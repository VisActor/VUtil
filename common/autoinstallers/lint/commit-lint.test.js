const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");

test("commitlint checks the message in a checkout with spaces", (t) => {
  // Keep the fixture under this directory so it can resolve the installed CLI.
  const root = fs.mkdtempSync(path.join(__dirname, "test checkout "));
  t.after(() => {
    assert.equal(path.dirname(root), __dirname);
    fs.rmSync(root, { recursive: true, force: true });
  });
  const dir = path.join(root, "common/autoinstallers/lint");
  fs.mkdirSync(dir, { recursive: true });
  for (const name of ["commit-lint.js", "commitlint.config.js"]) {
    fs.copyFileSync(path.join(__dirname, name), path.join(dir, name));
  }
  // Use a worktree-style .git file to isolate the fixture from the parent repo.
  const gitDir = path.join(root, "git data");
  fs.mkdirSync(gitDir);
  fs.writeFileSync(path.join(root, ".git"), "gitdir: git data\n");

  function check(message) {
    fs.writeFileSync(path.join(gitDir, "COMMIT_EDITMSG"), message);
    return spawnSync(process.execPath, [path.join(dir, "commit-lint.js")], {
      cwd: root,
      encoding: "utf8",
    });
  }

  const valid = check("fix: preserve spaces in checkout paths");
  assert.equal(valid.status, 0, valid.stderr);
  const invalid = check("fix: short");
  assert.equal(invalid.status, 1);
  assert.match(invalid.stdout + invalid.stderr, /header-min-length/);
});
