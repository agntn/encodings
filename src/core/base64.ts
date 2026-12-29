import { byAlphabet } from "./alphabets.ts";
import { ASCII_WHITESPACE } from "./bytes.ts";
import { radix2, type PaddedCodec } from "./radix2.ts";

const LETTERS_AND_DIGITS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

/** The base64 alphabets, in the order `info().options` lists them. */
export const BASE64_ALPHABETS = ["standard", "url", "megan35", "atom128"] as const;

/** The two RFC 4648 alphabets and CRYPO's MEGAN-35 and ATOM-128. */
export type Base64Alphabet = (typeof BASE64_ALPHABETS)[number];

/** Options for reading and writing base64. */
export interface Base64Options {
  /** Alphabet to use. Default: `standard`. */
  alphabet?: Base64Alphabet;
}

/** Options for reading base64. */
export interface Base64DecodeOptions extends Base64Options {
  /** Refuse non-zero bits past the last byte, so `YR` stops passing for `YQ`. Default: false. */
  canonical?: boolean;
}

/** Options for base64 output. */
export interface Base64EncodeOptions extends Base64Options {
  /** Pad the last block to four characters. Default: true. */
  padding?: boolean;
}

/** Base64 over bytes, without CRYPO's extra text escaping. */
export interface Base64Codec {
  encode(bytes: Uint8Array, options?: Readonly<Base64EncodeOptions>): string;
  decode(text: string, options?: Readonly<Base64DecodeOptions>): Uint8Array;
}

const BASE64 = { name: "base64", padding: true, ignore: ASCII_WHITESPACE };
const CODECS: Readonly<Record<Base64Alphabet, PaddedCodec>> = {
  standard: radix2({ ...BASE64, alphabet: `${LETTERS_AND_DIGITS}+/` }),
  url: radix2({ ...BASE64, alphabet: `${LETTERS_AND_DIGITS}-_` }),
  megan35: radix2({
    ...BASE64,
    alphabet: "3GHIJKLMNOPQRSTUb=cdefghijklmnopWXYZ/12+406789VaqrstuvwxyzABCDEF",
    padChar: "5",
  }),
  atom128: radix2({
    ...BASE64,
    alphabet: "/128GhIoPQROSTeUbADfgHijKLM+n0pFWXY456xyzB7=39VaqrstJklmNuZvwcdE",
    padChar: "C",
  }),
};

/** RFC 4648 pads with `=`, MEGAN-35 with `5` and ATOM-128 with `C`. */
export const base64: Base64Codec = {
  encode: (bytes, options = {}) =>
    byAlphabet(CODECS, options.alphabet, "standard").encode(bytes, {
      padding: options.padding ?? true,
    }),
  decode: (text, options = {}) =>
    byAlphabet(CODECS, options.alphabet, "standard").decode(text, options),
};
