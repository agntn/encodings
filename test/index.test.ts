import { readFileSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";
import { familyEntries } from "../build.config.ts";
import {
  EncodingError,
  InvalidOptionError,
  UnknownEncodingError,
  create,
  decode,
  encode,
  encodingFamilies,
  encodingInfos,
  encodings,
  has,
  hex,
  identify,
  register,
  resolveEncoding,
  version,
  type Encoding,
} from "../src/index.ts";

const manifest = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as {
  version: string;
  exports: Record<string, unknown>;
};

describe("@agntn/encodings", () => {
  it("exports the manifest version", () => {
    expect(version).toBe(manifest.version);
  });

  it("lists the built-ins in a fixed order", () => {
    expect(encodings()).toEqual([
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
      "square",
      "fen",
    ]);
  });

  it("gives every built-in a family from the list and a subpath for that family", () => {
    for (const info of encodingInfos()) {
      expect(encodingFamilies).toContain(info.family);
      expect(manifest.exports).toHaveProperty(`./${info.family}`);
    }
    expect([...familyEntries].toSorted()).toEqual([...encodingFamilies].toSorted());
  });
});

describe("family subpaths", () => {
  const expected: Record<string, string[]> = {
    binary: ["binary"],
    octal: ["octal"],
    decimal: ["decimal"],
    integer: ["integer"],
    hex: ["hex"],
    base32: ["BASE32_ALPHABETS", "base32"],
    base45: ["base45"],
    base58: ["BASE58_ALPHABETS", "base58", "createBase58", "createBase58check"],
    base64: ["BASE64_ALPHABETS", "base64"],
    base85: ["BASE85_ALPHABETS", "base85"],
    base91: ["base91"],
    base256: ["BASE256_ALPHABETS", "base256"],
    bech32: [
      "BECH32_LIMIT",
      "bech32",
      "bech32m",
      "fromWords",
      "fromWordsUnsafe",
      "segwit",
      "toWords",
    ],
    cashaddr: ["cashaddr"],
    uuencode: ["uuencode"],
    "quoted-printable": ["quotedPrintable"],
    html: ["html"],
    ita2: ["ITA2_ALPHABETS", "ita2"],
    prefix: ["PREFIX_CODES", "prefix"],
    chess: ["CHESS_LAYOUTS", "FEN_TURNS", "fen", "square"],
    charsets: ["CODE_PAGES", "charsets"],
    rlp: ["rlp"],
    protobuf: ["protobuf"],
    armor: ["armor"],
  };

  const subpathOnly = new Set([
    "createBase58",
    "createBase58check",
    "fromWords",
    "fromWordsUnsafe",
    "toWords",
  ]);

  it.each(Object.entries(expected))("./%s exposes only its codecs", async (family, names) => {
    const module = (await import(`../src/${family}.ts`)) as Record<string, unknown>;
    expect(Object.keys(module).toSorted()).toEqual(names.toSorted());
    const root = (await import("../src/index.ts")) as Record<string, unknown>;
    for (const name of names) {
      if (subpathOnly.has(name)) expect(root).not.toHaveProperty(name);
      else expect(module[name]).toBe(root[name]);
    }
  });
});

describe("resolveEncoding", () => {
  it.each([
    ["base64", "base64"],
    ["Base 64", "base64"],
    ["BASE_58", "base58"],
    ["Quoted Printable", "quoted-printable"],
    ["qp", "quoted-printable"],
    ["HTML entities", "html"],
    ["b64", "base64"],
    ["base16", "hex"],
    ["basE91", "base91"],
    ["base256emoji", "base256"],
  ])("reads %j as %s", (typed, name) => {
    expect(resolveEncoding(typed)).toBe(name);
  });

  it("names the available encodings when nothing matches", () => {
    expect(() => resolveEncoding("base62")).toThrow(UnknownEncodingError);
    expect(() => resolveEncoding("base62")).toThrow(
      /Available: binary, octal, decimal, integer, hex/u,
    );
    expect(() => resolveEncoding("toString")).toThrow(UnknownEncodingError);
    expect(() => resolveEncoding("base58check")).toThrow(UnknownEncodingError);
  });

  it("names the argument when the encoding name is not a string", () => {
    expect(() => resolveEncoding(5 as never)).toThrow(EncodingError);
    expect(() => resolveEncoding(5 as never)).toThrow(
      "resolveEncoding takes the encoding name as a string, got number",
    );
    expect(() => create(null as never)).toThrow(
      "create takes the encoding name as a string, got null",
    );
    expect(() => encodingInfos(5 as never)).toThrow(
      "encodingInfos takes the family as a string, got number",
    );
  });
});

describe("encode and decode with the arguments out of order", () => {
  const bytes = Uint8Array.of(1);

  it("says the arguments look swapped when the second one is an encoding", () => {
    expect(() => encode(bytes as never, "hex")).toThrow(EncodingError);
    expect(() => encode(bytes as never, "hex")).toThrow(
      'encode takes the encoding name as a string, got bytes; the arguments look swapped, call it as encode("hex", input)',
    );
    expect(() => decode(bytes as never, "Base 64")).toThrow(
      'decode takes the encoding name as a string, got bytes; the arguments look swapped, call it as decode("base64", text)',
    );
  });

  it("states the order when nothing points at a swap", () => {
    expect(() => encode(5 as never, bytes)).toThrow(
      "encode takes the encoding name as a string, got number; call it as encode(name, input)",
    );
    expect(() => decode(bytes as never, "zz")).toThrow(
      "decode takes the encoding name as a string, got bytes; call it as decode(name, text)",
    );
  });

  it("leaves a string name as it was", () => {
    expect(() => encode("nope", bytes)).toThrow(UnknownEncodingError);
    expect(encode("hex", Uint8Array.of(1, 171))).toBe("01ab");
  });
});

describe("encode and decode through the registry", () => {
  it("reads strings as UTF-8 and takes bytes as they are", () => {
    expect(encode("base64", "zażółć")).toBe("emHFvMOzxYLEhw==");
    expect(encode("hex", new Uint8Array([1, 2]))).toBe("0102");
  });

  it("names the type it got instead of failing inside a codec", () => {
    expect(() => encode("hex", null as never)).toThrow("hex: encode takes text or bytes, got null");
    expect(() => encode("base64", 42 as never)).toThrow(
      "base64: encode takes text or bytes, got number",
    );
    expect(() => decode("base64", null as never)).toThrow("base64: decode takes text, got null");
  });

  it.each(encodings())("%s refuses null with an EncodingError", (name) => {
    expect(() => encode(name, null as never)).toThrow(
      `${name}: encode takes text or bytes, got null`,
    );
    expect(() => decode(name, null as never)).toThrow(`${name}: decode takes text, got null`);
  });

  it("checks options against what the encoding declares", () => {
    expect(encode("hex", "A", { upper: true })).toBe("41");
    expect(encode("hex", "ÿ", { upper: true })).toBe("C3BF");
    expect(() => encode("base45", "x", { upper: true })).toThrow(
      "Invalid option upper=true: this encoding takes no options",
    );
    expect(() => encode("hex", "x", { lower: true })).toThrow(
      "not an option here; use codepoints, upper",
    );
    expect(() => encode("hex", "x", { upper: "yes" })).toThrow("must be a boolean");
    expect(encode("base32", "f")).toBe("MY======");
    expect(encode("base32", "f", { padding: false })).toBe("MY");
    expect(encode("base32", "f", { alphabet: "hex", padding: false })).toBe("CO");
    expect(encode("base32", "f", { alphabet: "crockford" })).toBe("CR");
    expect(
      encode("base64", new Uint8Array([0xfb, 0xff]), { alphabet: "url", padding: false }),
    ).toBe("-_8");
    expect(encode("base58", new Uint8Array([0]), { check: true })).toBe("1Wh4bh");
    expect(encode("base85", new Uint8Array(4), { alphabet: "ascii85", delimiters: true })).toBe(
      "<~z~>",
    );
    expect(() => encode("base85", "x", { delimiters: true })).toThrow(
      "only the ascii85 alphabet has them",
    );
    expect(() => encode("base32", "f", { alphabet: "flickr" })).toThrow(
      "Invalid option alphabet=flickr: use one of standard, hex, crockford, z",
    );
    expect(() => encode("base45", "f", { padding: false })).toThrow("takes no options");
    expect(() => encode("bech32", "x")).toThrow(InvalidOptionError);
    expect(() => encode("bech32", "x")).toThrow(
      "Option prefix is missing: Human-readable part, such as bc, tb or npub",
    );
  });

  it("reads with the options marked decode and refuses the rest", () => {
    expect(decode("base32", "CO", { alphabet: "hex" }).bytes).toEqual(new Uint8Array([0x66]));
    expect(decode("base64", "-_8", { alphabet: "url" }).bytes).toEqual(
      new Uint8Array([0xfb, 0xff]),
    );
    expect(decode("base58", "1Wh4bh", { check: true }).bytes).toEqual(new Uint8Array([0]));
    expect(decode("base85", "<~z~>", { alphabet: "ascii85" }).bytes).toEqual(new Uint8Array(4));
    expect(decode("binary", "1001000 1101001", { symbols: "01", bits: 7 }).bytes).toEqual(
      new TextEncoder().encode("Hi"),
    );
    expect(encode("binary", "Hi", { symbols: "ab", order: "lsb", separate: false })).toBe(
      "aaabaababaababba",
    );
    expect(() => decode("binary", "0", { separate: false })).toThrow(
      "not an option here; use symbols, bits, order",
    );
    expect(() => decode("binary", "0", { bits: "7" })).toThrow("must be a number");
    expect(() => decode("binary", "0", { order: "middle" })).toThrow("use one of msb, lsb");
    expect(() => decode("base64", "-_8")).toThrow("not in the alphabet");
    expect(() => decode("base32", "MY", { padding: false })).toThrow(
      "not an option here; use alphabet, canonical",
    );
    expect(() => decode("base85", "x", { delimiters: true })).toThrow(
      "not an option here; use alphabet",
    );
    expect(() => decode("octal", "101", { separate: true })).toThrow(
      "this encoding takes no options",
    );
    expect(() => decode("hex", "41", { upper: true })).toThrow(
      "not an option here; use codepoints",
    );
    expect(() => decode("base32", "CO", { alphabet: true })).toThrow("must be a string");
    expect(() => decode("base58", "1", { alphabet: "z" })).toThrow(
      "use one of bitcoin, flickr, ripple",
    );
  });

  it("takes canonical to decode base32 and base64 only", () => {
    expect(decode("base64", "YQ==", { canonical: true }).bytes).toEqual(new Uint8Array([0x61]));
    expect(() => decode("base64", "YR==", { canonical: true })).toThrow(
      expect.objectContaining({ name: "DecodeError", index: 1 }),
    );
    expect(() => decode("base32", "CP", { alphabet: "hex", canonical: true })).toThrow(
      '"P" (U+0050) at index 1 leaves non-zero bits after the last byte',
    );
    expect(() => encode("base64", "a", { canonical: true })).toThrow(
      "not an option here; use alphabet, padding",
    );
    expect(() => decode("base58", "1", { canonical: true })).toThrow(InvalidOptionError);
    expect(
      create("base32")
        .info()
        .options.find((option) => option.name === "canonical"),
    ).toMatchObject({ decode: true, narrows: true, default: false });
  });

  it("returns a segwit address as its program with the version in details", () => {
    const decoded = decode("bech32", "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4");
    expect(hex.encode(decoded.bytes)).toBe("751e76e8199196d454941c45d1b3a323f1433bd6");
    expect(decoded.details).toEqual({ prefix: "bc", witnessVersion: 0 });
  });

  it("reads a Taproot address with m and refuses a version 0 address with it", () => {
    const taproot = "bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqzk5jj0";
    expect(decode("bech32", taproot, { m: true }).details).toEqual({
      prefix: "bc",
      witnessVersion: 1,
    });
    expect(() => decode("bech32", taproot)).toThrow("checksum is bech32m's");
    expect(() =>
      decode("bech32", "bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4", { m: true }),
    ).toThrow("checksum is bech32's");
    const written = encode("bech32", "hi", { prefix: "test", m: true });
    expect(new TextDecoder().decode(decode("bech32", written, { m: true }).bytes)).toBe("hi");
    expect(() => decode("bech32", written)).toThrow("checksum is bech32m's");
  });

  it("requires a CashAddr prefix only where the text cannot supply it", () => {
    const payload = "0076a04053bda0a88bda5177b86a15c3b29f559873";
    const bytes = hex.decode(payload);
    const short = "qpm2qsznhks23z7629mms6s4cwef74vcwvy22gdx6a";
    const options = { prefix: "bitcoincash" };
    const full = `${options.prefix}:${short}`;
    expect(() => encode("cashaddr", bytes)).toThrow("Option prefix is missing");
    expect(encode("cashaddr", bytes, options)).toBe(full);
    expect(decode("cashaddr", full)).toEqual({ bytes, details: options });
    expect(decode("cashaddr", short, options)).toEqual({ bytes, details: options });
    expect(() => decode("cashaddr", short)).toThrow("Option prefix is missing");
    expect(() => decode("cashaddr", full, { prefix: "ecash" })).toThrow("prefix does not match");
  });

  it("returns plain bech32 data, such as a Nostr key, as bytes", () => {
    const npub = encode(
      "bech32",
      hex.decode("7e7e9c42a91bfef19fa929e5fda1b72e0ebc1a4c1141673e2794234d86addf4e"),
      {
        prefix: "npub",
      },
    );
    expect(npub).toBe("npub10elfcs4fr0l0r8af98jlmgdh9c8tcxjvz9qkw038js35mp4dma8qzvjptg");
    const decoded = decode("bech32", npub);
    expect(decoded.details).toEqual({ prefix: "npub" });
    expect(hex.encode(decoded.bytes)).toBe(
      "7e7e9c42a91bfef19fa929e5fda1b72e0ebc1a4c1141673e2794234d86addf4e",
    );
  });

  it("reads a long Lightning-style text without the 90-character limit", () => {
    const long = encode("bech32", new Uint8Array(100), { prefix: "lnbc", limit: 400 });
    expect(decode("bech32", long).bytes).toHaveLength(100);
  });

  it("carries a uuencode file name and mode in details", () => {
    const text = encode("uuencode", "Cat", { name: "cat.txt", mode: "600" });
    expect(decode("uuencode", text).details).toEqual({ mode: "600", name: "cat.txt" });
  });
});

describe("register", () => {
  it("adds an encoding that the registry and identify use", () => {
    const reverse: Encoding = {
      name: "reversed-hex",
      info: () => ({
        name: "reversed-hex",
        label: "Reversed hex",
        description: "Hex, written backwards",
        family: "test",
        standard: "none",
        alphabet: "0123456789abcdef",
        checksum: false,
        padding: false,
        options: [],
      }),
      encode: (input) => create("hex").encode(input).split("").toReversed().join(""),
      decode: (text) => create("hex").decode(text.split("").toReversed().join("")),
    };
    register(reverse);
    expect(has("reversed-hex")).toBe(true);
    expect(encode("reversed-hex", "A")).toBe("14");
    expect(encodingInfos("test").map((info) => info.name)).toEqual(["reversed-hex"]);
    expect(identify("14", { encodings: ["reversed-hex"] })[0]?.encoding).toBe("reversed-hex");
  });
});
