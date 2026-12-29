import { equalBytes, toBytes, utf8, requireText } from "./bytes.ts";
import { InvalidOptionError } from "./errors.ts";
import { create, encodings } from "./registry.ts";
import type { Decoded, Encoding, EncodingInfo, EncodingOption } from "./types.ts";

/** Option values one reading of a text used, such as `{ alphabet: "hex" }` for base32. */
type Reading = Readonly<Record<string, string | number | boolean>>;

/** One encoding a text decodes in, with how much the result supports it. */
export interface EncodingCandidate {
  /** Registry name. */
  encoding: string;
  /** Decode options this reading needs, when it is not the default one. */
  options?: Readonly<Record<string, string | number | boolean>>;
  /** Score from 0 to 1. It ranks candidates; it is not a probability. */
  confidence: number;
  /** What raised the score, in the order it was added. */
  reasons: string[];
  /** Decoded bytes. */
  bytes: Uint8Array;
  /** The bytes as text, when they are valid UTF-8. */
  text?: string;
  /** Parts of the text that are not data, such as a bech32 prefix. */
  details: Record<string, string | number>;
}

/** Options for `identify`. */
export interface IdentifyOptions {
  /** Most candidates to return. Default: 5. */
  limit?: number;
  /** Encodings to try; default all registered. */
  encodings?: readonly string[];
}

/** Options for `peel`. */
export interface PeelOptions {
  /** Most layers to take off. Default: 10. */
  limit?: number;
  /** Encodings to try at each layer; default all registered. */
  encodings?: readonly string[];
}

/** One layer `peel` took off. */
export interface PeelLayer extends EncodingCandidate {
  /**
   * Whether something backs the layer: a checksum, framing, or at least eight bytes of readable
   * text. Only the last layer can be unconfirmed, and then it is a best guess.
   */
  confirmed: boolean;
}

/** A candidate with what `peel` needs to know about it. */
interface Scored {
  candidate: EncodingCandidate;
  /** Backed by a checksum, framing or enough readable text. */
  confirmed: boolean;
  /** The bytes read as text, so the next layer can start from it. */
  readable: boolean;
}

/** Fewest readable bytes that back a layer alone; plain words decode to less by chance. */
const MIN_TEXT_BYTES = 8;

/** Base58 decoding is quadratic in the text length; real base58 strings are short. */
const BASE58_MAX_LENGTH = 1024;

/** Weight of each kind of evidence; the sum is capped at 1. */
const WEIGHTS = { checksum: 0.55, framing: 0.2, text: 0.35, alphabet: 0.15 } as const;

/**
 * Share of characters that read as text: printable ASCII, tab, line breaks and any non-ASCII
 * letter, mark, number, punctuation or symbol.
 *
 * @param text - Decoded text.
 * @returns {number} From 0 to 1.
 */
function printable(text: string): number {
  let count = 0;
  let total = 0;
  for (const character of text) {
    total++;
    if (/[\t\n\r\x20-\x7E]|[\p{L}\p{M}\p{N}\p{P}\p{S}\p{Zs}]/u.test(character)) count++;
  }
  return total === 0 ? 0 : count / total;
}

/** Framing only one encoding writes: a test on the trimmed text, its name, and the readings it fits. */
interface Frame {
  test: RegExp;
  label: string;
  /** Whether the reading writes this framing; every reading when left out. */
  fits?: (reading: Reading) => boolean;
}

/** Framing by registry name. */
const FRAMING: Readonly<Record<string, Frame>> = {
  hex: { test: /^0x/iu, label: "0x prefix" },
  base64: { test: /=$/u, label: "padding fits the block length" },
  base32: {
    test: /=$/u,
    label: "padding fits the block length",
    fits: (reading) => reading["alphabet"] === undefined || reading["alphabet"] === "hex",
  },
  base85: {
    test: /^<~[\s\S]*~>$/u,
    label: "<~ ~> delimiters",
    fits: (reading) => reading["alphabet"] === "ascii85",
  },
  base256: {
    test: /^🚀/u,
    label: "🚀 multibase prefix",
    fits: (reading) => reading["multibase"] === true,
  },
  uuencode: { test: /^begin [0-7]{3,4} /mu, label: "begin line" },
  "quoted-printable": { test: /=[0-9A-F]{2}/u, label: "=XX escapes" },
  html: { test: /&(?:#(?:[Xx][\dA-Fa-f]+|\d+)|[\dA-Za-z]+);/u, label: "&...; references" },
};

/** Encodings that read nearly any text, so a decoding counts only next to their framing. */
const FRAMED_ONLY = new Set(["quoted-printable", "html"]);

/** Encodings that read nearly anything, so only readable text counts, this many bytes of it. */
const TEXT_ONLY: Readonly<Record<string, number>> = { integer: MIN_TEXT_BYTES, ita2: 1 };

/** Options the guess never flips, since each reads nearly any digits or bits as text. */
const UNGUESSED: Readonly<Record<string, readonly string[]>> = {
  decimal: ["codepoints"],
  hex: ["codepoints"],
  ita2: ["numbers"],
  prefix: ["code"],
  square: ["layout", "bitboard"],
  fen: ["layout", "bitboards"],
};

/**
 * Framing in the text that only this encoding, read this way, writes.
 *
 * @param encoding - Registry name.
 * @param reading - Decode options of the reading.
 * @param text - The text as given.
 * @returns {string | undefined} What was found, or nothing.
 */
function framing(encoding: string, reading: Reading, text: string): string | undefined {
  const rule = FRAMING[encoding];
  if (!rule || !(rule.fits?.(reading) ?? true)) return undefined;
  return rule.test.test(text.trim()) ? rule.label : undefined;
}

/**
 * Whether a reading verified a checksum: the encoding always carries one, or the reading turned
 * on an option that adds one, such as base58's `check`.
 *
 * @param info - The encoding's metadata.
 * @param reading - Decode options of the reading.
 * @returns {boolean} Whether a checksum matched.
 */
function checksummed(info: EncodingInfo, reading: Reading): boolean {
  return (
    info.checksum ||
    info.options.some(
      (option) => option.checksum === true && (reading[option.name] ?? option.default) === true,
    )
  );
}

/**
 * Scores what the text carries besides its decoded bytes: a checksum and framing.
 *
 * @param checksum - Whether a checksum matched.
 * @param frame - Framing found in the text, if any.
 * @returns {{ score: number; reasons: string[] }} The score and what raised it.
 */
function marks(checksum: boolean, frame: string | undefined): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 0;
  if (checksum) {
    score += WEIGHTS.checksum;
    reasons.push("checksum matches");
  }
  if (frame) {
    score += WEIGHTS.framing;
    reasons.push(frame);
  }
  return { score, reasons };
}

/**
 * Whether a decoding backs a layer of `peel`: a checksum, framing or enough readable text.
 *
 * @param checksum - Whether a checksum matched.
 * @param frame - Framing found in the text, if any.
 * @param readable - Whether the bytes read as text.
 * @param length - How many bytes it decoded to.
 * @returns {boolean} Whether something confirms it.
 */
function backed(
  checksum: boolean,
  frame: string | undefined,
  readable: boolean,
  length: number,
): boolean {
  return checksum || frame !== undefined || (readable && length >= MIN_TEXT_BYTES);
}

/**
 * Whether a decoding counts at all: one that reads nearly anything needs enough readable text.
 *
 * @param encoding - Registry name.
 * @param readable - Whether the bytes read as text.
 * @param length - How many bytes it decoded to.
 * @returns {boolean} Whether to score it.
 */
function speaks(encoding: string, readable: boolean, length: number): boolean {
  const least = Object.hasOwn(TEXT_ONLY, encoding) ? TEXT_ONLY[encoding] : undefined;
  return least === undefined || (readable && length >= least);
}

/**
 * Scores one decoding of the text. `R&D` is valid HTML and ASCII valid Quoted-Printable, so both
 * count only with their framing.
 *
 * @param info - The encoding's metadata.
 * @param reading - Decode options of the reading.
 * @param text - The text as given.
 * @param decoded - What the encoding decoded it to.
 * @returns {Scored | undefined} The candidate, or nothing when this decoding says nothing.
 */
function candidate(
  info: EncodingInfo,
  reading: Reading,
  text: string,
  decoded: Decoded,
): Scored | undefined {
  const frame = framing(info.name, reading, text);
  if (FRAMED_ONLY.has(info.name) && !frame) return undefined;
  const asText = utf8(decoded.bytes);
  const share = asText === undefined ? 0 : printable(asText);
  const readable = share >= 0.95;
  if (!speaks(info.name, readable, decoded.bytes.length)) return undefined;
  const checksum = checksummed(info, reading);
  const { reasons, score: marked } = marks(checksum, frame);
  let score = marked;
  score += WEIGHTS.text * share;
  if (readable) reasons.push("decodes to readable text");
  const size = Math.max(2, Array.from(info.alphabet).length);
  score += WEIGHTS.alphabet * Math.max(0, 1 - Math.log2(size) / 7);
  if (size <= 16) reasons.push(`fits a ${size}-character alphabet`);
  const candidate: EncodingCandidate = {
    encoding: info.name,
    confidence: Math.min(1, Math.round(score * 1000) / 1000),
    reasons,
    bytes: decoded.bytes,
    ...(asText === undefined ? {} : { text: asText }),
    details: decoded.details,
  };
  const confirmed = backed(checksum, frame, readable, decoded.bytes.length);
  return { candidate, confirmed, readable };
}

/**
 * A shuffled base64 alphabet leaves no signature worth guessing.
 *
 * @param name - Registry name.
 * @param option - The option.
 * @returns {(string | boolean)[]} Non-default values worth trying.
 */
function alternatives(name: string, option: EncodingOption): (string | boolean)[] {
  if (option.choices) {
    const base64 = name === "base64" && option.name === "alphabet";
    return option.choices.filter(
      (choice) =>
        choice !== option.default && !(base64 && (choice === "megan35" || choice === "atom128")),
    );
  }
  return option.type === "boolean" ? [option.default !== true] : [];
}

/**
 * Whether the guess flips an option: never one that only narrows or one in `UNGUESSED`.
 *
 * @param name - Registry name.
 * @param option - The option.
 * @returns {boolean} Whether to try its other values.
 */
function guessed(name: string, option: EncodingOption): boolean {
  if (option.decode !== true || option.narrows === true) return false;
  return !Object.hasOwn(UNGUESSED, name) || !UNGUESSED[name]!.includes(option.name);
}

/**
 * Try the defaults first, then combinations of the options worth guessing.
 *
 * @param info - The encoding's metadata.
 * @returns {Reading[]} Option values per reading.
 */
function readings(info: EncodingInfo): Reading[] {
  return info.options
    .filter((option) => guessed(info.name, option))
    .reduce<Reading[]>(
      (sets, option) => [
        ...sets,
        ...alternatives(info.name, option).flatMap((value) =>
          sets.map((set) => ({ ...set, [option.name]: value })),
        ),
      ],
      [{}],
    )
    .toSorted((left, right) => Object.keys(left).length - Object.keys(right).length);
}

/**
 * Decodes the text, or says it cannot be read that way.
 *
 * @param encoding - The encoding.
 * @param text - The text as given.
 * @param options - Decode options of this reading.
 * @returns {Decoded | undefined} The result, or nothing.
 */
function read(encoding: Encoding, text: string, options: Reading): Decoded | undefined {
  try {
    return encoding.decode(text, options);
  } catch {
    return undefined;
  }
}

/**
 * Decodes the text in every reading, dropping one whose bytes a reading with fewer changes gave.
 *
 * @param name - Registry name.
 * @param text - The text as given.
 * @param own - The text's own UTF-8 bytes.
 * @returns {Scored[]} The scored candidates, possibly none.
 */
function attempt(name: string, text: string, own: Uint8Array): Scored[] {
  const encoding = create(name);
  const info = encoding.info();
  if (info.family === "base58" && text.length > BASE58_MAX_LENGTH) return [];
  const kept: { options: Reading; decoded: Decoded }[] = [];
  for (const options of readings(info)) {
    const decoded = read(encoding, text, options);
    if (decoded && !kept.some((seen) => equalBytes(seen.decoded.bytes, decoded.bytes))) {
      kept.push({ options, decoded });
    }
  }
  return kept
    .filter(({ decoded }) => decoded.bytes.length > 0 && !equalBytes(decoded.bytes, own))
    .flatMap(({ options, decoded }) => {
      const scored = candidate(info, options, text, decoded);
      if (!scored) return [];
      if (Object.keys(options).length === 0) return [scored];
      return [{ ...scored, candidate: { ...scored.candidate, options } }];
    });
}

/**
 * Scores every encoding the text decodes in, best first.
 *
 * @param text - Text in an unknown encoding.
 * @param names - Registry names to try.
 * @returns {Scored[]} Candidates, best first.
 */
function rank(text: string, names: readonly string[]): Scored[] {
  const own = toBytes(text);
  return names
    .flatMap((name) => attempt(name, text, own))
    .toSorted((left, right) => right.candidate.confidence - left.candidate.confidence);
}

/**
 * Reads the shared options of `identify` and `peel`.
 *
 * @param limit - The limit given.
 * @param wanted - Encodings given, if any.
 * @returns {string[]} Registry names to try.
 */
function tried(limit: number, wanted: readonly string[] | undefined): string[] {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new InvalidOptionError("limit", limit, "must be a positive integer");
  }
  return wanted?.map((name) => create(name).name) ?? encodings();
}

/**
 * Ranks the encodings a text decodes in. Each candidate's score adds what supports it: a
 * checksum that matches, framing only that encoding writes, decoded bytes that read as text,
 * and a small alphabet, since text that fits a small alphabet is likelier written in it. An
 * encoding that fails to decode the text, decodes it to nothing, or decodes it to its own
 * bytes is left out.
 *
 * @param text - Text in an unknown encoding.
 * @param options - How many candidates to return and which encodings to try.
 * @returns {EncodingCandidate[]} Candidates, best first.
 */
export function identify(
  text: string,
  options: Readonly<IdentifyOptions> = {},
): EncodingCandidate[] {
  requireText("identify", text);
  const { limit = 5 } = options;
  const names = tried(limit, options.encodings);
  return rank(text, names)
    .slice(0, limit)
    .map((entry) => entry.candidate);
}

/**
 * Whether unconfirmed text still looks encoded rather than plain: a digit, and no whitespace
 * unless the guess is a small alphabet like hex. Prose decodes in base32 too.
 *
 * @param text - The text the guess decodes.
 * @param encoding - Registry name of the best candidate for it.
 * @returns {boolean} Whether to show the guess.
 */
function looksEncoded(text: string, encoding: string): boolean {
  if (!/\d/u.test(text)) return false;
  return !/\s/u.test(text.trim()) || Array.from(create(encoding).info().alphabet).length <= 16;
}

/**
 * Picks the next layer of `peel`: the best confirmed candidate, else the best guess when the
 * text still looks encoded.
 *
 * @param text - The text to take a layer off.
 * @param names - Registry names to try.
 * @returns {Scored | undefined} The layer, or nothing when peeling stops here.
 */
function nextLayer(text: string, names: readonly string[]): Scored | undefined {
  const ranked = rank(text, names);
  const next = ranked.find((entry) => entry.confirmed) ?? ranked[0];
  if (next === undefined) return undefined;
  return next.confirmed || looksEncoded(text, next.candidate.encoding) ? next : undefined;
}

/**
 * Takes encodings off one layer at a time, each the best confirmed candidate, while it decodes
 * to text. When nothing is confirmed but the text still looks encoded, the best guess comes last
 * with `confirmed: false`, so base64 over encrypted bytes still shows.
 *
 * @param text - Text in an unknown encoding, perhaps several.
 * @param options - Most layers and which encodings to try.
 * @returns {PeelLayer[]} Layers, outermost first; empty when nothing decodes the text.
 */
export function peel(text: string, options: Readonly<PeelOptions> = {}): PeelLayer[] {
  requireText("peel", text);
  const { limit = 10 } = options;
  const names = tried(limit, options.encodings);
  const layers: PeelLayer[] = [];
  let current: string | undefined = text;
  while (current !== undefined && layers.length < limit) {
    const next = nextLayer(current, names);
    if (next === undefined) break;
    layers.push({ ...next.candidate, confirmed: next.confirmed });
    current = next.confirmed && next.readable ? next.candidate.text : undefined;
  }
  return layers;
}
