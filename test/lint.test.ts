import { spawnSync } from "node:child_process";
import { mkdtempDisposableSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vite-plus/test";

it("allows three parameters on an arrow function but flags a fourth", () => {
  using dir = mkdtempDisposableSync(join(tmpdir(), "encodings-lint-"));
  const file = join(dir.path, "arrows.ts");
  writeFileSync(
    file,
    `export const three = (a: number, b: number, c: number) => a + b + c;
export const four = (a: number, b: number, c: number, d: number) => a + b + c + d;
`,
  );
  const vp = fileURLToPath(import.meta.resolve("vite-plus/bin"));
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [vp, "lint", "--format=json", "--threads=1", file],
    { cwd: join(import.meta.dirname, ".."), encoding: "utf8" },
  );
  expect(status, stderr).toBe(1);
  expect(JSON.parse(stdout)).toMatchObject({
    diagnostics: [{ code: "eslint(max-params)", labels: [{ span: { line: 2 } }] }],
  });
});
