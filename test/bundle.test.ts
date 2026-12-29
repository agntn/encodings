import { spawnSync } from "node:child_process";
import { globSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { rolldown } from "vite/rolldown";
import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";
import { familyEntries, standaloneEntries } from "../build.config.ts";

const root = join(import.meta.dirname, "..");
let packed = "";

const entries = [...familyEntries, ...standaloneEntries];

/** A string only that family's code carries, so finding it elsewhere means a leak. */
const markers: Record<(typeof entries)[number], string> = {
  binary: "is not a bit",
  octal: "is not an octal digit",
  decimal: "is not a decimal digit",
  integer: "over width",
  hex: "is not a hex digit",
  base32: "ybndrfg8ejkmcpqxot1uwisza345h769",
  base45: "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:",
  base58: "rpshnaf39wBUDNEGHJKLM4PQRST7VWXYZ2bcdeCg65jkm8oFqi1tuvAxyz",
  base64: "-_",
  base85: ".-:+=^!/*?&<>()[]{}@%$#",
  base91: "@[]^_`{|}~",
  base256: "is not in the table",
  bech32: "a segwit address carries a version word first",
  cashaddr: "supply the network for a prefixless CashAddr",
  uuencode: "begin-base64",
  "quoted-printable": "must be escaped",
  html: "a reference names a character",
  ita2: "teleprinters print capitals only",
  prefix: "is not prefix-free",
  chess: "the last square",
  charsets: "has no byte",
  rlp: "wraps a single byte",
  protobuf: "length runs past the end",
  armor: "a cleartext signed message is not armor",
};

/** Families a subpath is built on, whose code belongs in its bundle: armor is base64 inside. */
const builtOn: Partial<Record<(typeof entries)[number], readonly string[]>> = {
  armor: ["base64"],
};

/** Strings of the registry and `identify`, which no family subpath should load. */
const registryMarkers = ["decodes to readable text", "Lightning invoices need more"];

/**
 * Builds the current source with `build.config.ts` into a directory inside the repo, never an
 * old `dist`; inside the repo so the bundle resolves `@agntn/hashes` from `node_modules`.
 */
beforeAll(() => {
  packed = mkdtempSync(join(root, "node_modules/.cache-encodings-bundle-"));
  const script = `
    import { build } from "obuild";
    import config from "./build.config.ts";
    const outDir = ${JSON.stringify(packed)};
    await build({
      ...config,
      cwd: ${JSON.stringify(root)},
      entries: config.entries.map((entry) => ({ ...entry, outDir })),
    });
  `;
  const { status, stderr } = spawnSync(process.execPath, ["--input-type=module", "-e", script], {
    cwd: root,
    encoding: "utf8",
  });
  if (status !== 0) throw new Error(`obuild failed:\n${stderr}`);
}, 60_000);

afterAll(() => {
  if (packed) rmSync(packed, { recursive: true, force: true });
});

/**
 * Bundles a consumer of one built entry, minified.
 *
 * @param entry - Entry file name without extension.
 * @param consumer - What the consumer re-exports, every export by default.
 * @returns {Promise<string>} The bundle.
 */
async function bundle(entry: string, consumer = "*"): Promise<string> {
  const input = join(packed, `consumer-${entry}.mjs`);
  const from = JSON.stringify(join(packed, `${entry}.mjs`));
  writeFileSync(input, `export ${consumer} from ${from};\n`);
  const build = await rolldown({ input, platform: "node", logLevel: "silent" });
  const { output } = await build.generate({ format: "esm", minify: true });
  return output.map((chunk) => ("code" in chunk ? chunk.code : "")).join("\n");
}

describe("family subpaths", () => {
  it.each(entries)("%s carries its own codec and no other", async (family) => {
    const code = await bundle(family);
    expect(code).toContain(markers[family]);
    for (const [other, marker] of Object.entries(markers)) {
      if (other === family || markers[family].includes(marker)) continue;
      if (builtOn[family]?.includes(other) === true) continue;
      expect(code, `${family} pulled in ${other}`).not.toContain(marker);
    }
    for (const marker of registryMarkers) expect(code).not.toContain(marker);
  });

  it("leaves SHA-256 out of a consumer of createBase58 alone", async () => {
    const roundConstant = String(0x42_8a_2f_98);
    expect(await bundle("base58")).toContain(roundConstant);
    expect(await bundle("base58", "{ createBase58 }")).not.toContain(roundConstant);
  });

  /* fen reads squares through chess.ts, so the dependency only runs one way. */
  it("leaves the FEN parser out of a consumer of square alone", async () => {
    const parser = "follows the move number";
    expect(await bundle("chess")).toContain(parser);
    expect(await bundle("chess", "{ square }")).not.toContain(parser);
  });

  it("keeps the root entry whole: the registry and every family", async () => {
    const code = await bundle("index");
    for (const marker of [...Object.values(markers), ...registryMarkers]) {
      expect(code).toContain(marker);
    }
  });
});

describe("source maps", () => {
  /** obuild strips comments without updating the map, so a shipped one sends a trace to a `}`. */
  it("ships none, and no file points at one", () => {
    const pointers = globSync("**/*.{mjs,d.mts}", { cwd: packed }).filter((file) =>
      readFileSync(join(packed, file), "utf8").includes("sourceMappingURL"),
    );

    expect([...globSync("**/*.map", { cwd: packed }), ...pointers]).toEqual([]);
  });
});
