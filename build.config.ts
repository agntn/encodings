import { defineBuildConfig } from "obuild/config";

/** One subpath per family, so a caller that needs base58 loads base58 without the registry. */
export const familyEntries = [
  "binary",
  "octal",
  "decimal",
  "integer",
  "hex",
  "base32",
  "base45",
  "base58",
  "base64",
  "base85",
  "base91",
  "base256",
  "bech32",
  "cashaddr",
  "uuencode",
  "quoted-printable",
  "html",
  "ita2",
  "prefix",
  "chess",
] as const;

/** None of these codecs fits `Encoding`'s text and bytes contract. */
export const standaloneEntries = ["charsets", "rlp", "protobuf", "armor"] as const;

export default defineBuildConfig({
  entries: [
    {
      /** One bundle, so every entry shares the registry the MCP server reads. */
      type: "bundle",
      input: [
        "./src/index.ts",
        "./src/cli.ts",
        "./src/ai.ts",
        "./src/mcp.ts",
        "./src/tools.ts",
        ...[...familyEntries, ...standaloneEntries].map((name) => `./src/${name}.ts`),
      ],
      /** No maps: the JS ones point at the wrong lines, the d.ts ones at a src/ we don't ship. */
      dts: { sourcemap: false },
    },
  ],
});
