/**
 * Tool executors behind the definitions in `tools.ts`, loaded on the first call.
 *
 * Each executor returns the text a caller reads plus the structured details the agent harnesses
 * attach to the call. An MCP client sees only the text, so every fact needed for a follow-up
 * call has to be in it. Arguments are checked here as well as in the schemas, since a caller can
 * reach an executor without them.
 */

import { base64 } from "./core/base64.ts";
import { utf8 } from "./core/bytes.ts";
import { InvalidOptionError, MissingOptionError, quote, token } from "./core/errors.ts";
import { hex } from "./core/hex.ts";
import { identify, peel, type EncodingCandidate, type PeelLayer } from "./core/identify.ts";
import { create, encodingInfos } from "./core/registry.ts";
import { bytesText, textBytes } from "./core/transcode.ts";
import type { EncodingInfo, EncodingOption } from "./core/types.ts";
import {
  CHARSET_FORMATS,
  INPUT_FORMATS,
  MAX_BASE58_LENGTH,
  MAX_CANDIDATES,
  MAX_FEN_FIELD_LENGTH,
  MAX_NAME_LENGTH,
  MAX_PREFIX_LENGTH,
  MAX_SYMBOLS_LENGTH,
  MAX_TEXT_LENGTH,
  OUTPUT_FORMATS,
  type CharsetFormat,
  type InputFormat,
  type OutputFormat,
} from "./tool-contract.ts";

/** The contract the playground and the docs read, so a limit changes in one place. */
export {
  CHARSET_FORMATS,
  INPUT_FORMATS,
  MAX_BASE58_LENGTH,
  MAX_CANDIDATES,
  MAX_TEXT_LENGTH,
  OUTPUT_FORMATS,
};

/**
 * Text for the model plus details for the harness, shared by every tool surface.
 * A failure throws instead: Pi records every returned value as a successful call.
 */
export interface ToolResult<Details> {
  content: Array<{ type: "text"; text: string }>;
  details: Details;
}

export interface EncodeDetails {
  encoding: string;
  /** Encoded text. */
  text: string;
  /** Bytes encoded. */
  byteLength: number;
}

export interface DecodeDetails {
  encoding: string;
  /** Decode options the encoding read with. */
  options: Record<string, string | number | boolean>;
  /** Format `value` is written in. */
  format: Exclude<OutputFormat, "auto">;
  /** The decoded bytes in `format`. */
  value: string;
  /** Decoded bytes in hex, whatever the format. */
  hex: string;
  byteLength: number;
  /** Non-data parts of the text: a bech32 prefix, a witness version, a uuencode file name. */
  details: Record<string, string | number>;
}

export interface IdentifyCandidate {
  encoding: string;
  /** Decode options this reading needs, such as `{ hex: true }`. */
  options?: Record<string, string | number | boolean>;
  confidence: number;
  reasons: string[];
  hex: string;
  byteLength: number;
  text?: string;
  details: Record<string, string | number>;
  /** On a peeled layer: whether a checksum, framing or readable text backs it. */
  confirmed?: boolean;
}

export interface IdentifyDetails {
  /** Candidates, best first; empty with `peel`. */
  candidates: IdentifyCandidate[];
  /** With `peel`: the layers taken off, outermost first. */
  layers?: IdentifyCandidate[];
}

export interface InfoDetails {
  encodings: EncodingInfo[];
}

export interface CharsetConvertDetails {
  /** How the text was read into bytes. */
  from: CharsetFormat;
  /** How the bytes were written back. */
  to: CharsetFormat;
  /** The bytes written as `to` says. */
  text: string;
  /** The bytes in between, in hex. */
  hex: string;
  byteLength: number;
}

/** Characters shown of a decoded value per candidate before it is cut. */
const PREVIEW_LENGTH = 200;

const NAME_LENGTH = { max: MAX_NAME_LENGTH };
const TEXT_LENGTH = { max: MAX_TEXT_LENGTH };
const INPUT_LENGTH = { min: 0, max: MAX_TEXT_LENGTH };
const INPUT_FORMAT = { allowed: INPUT_FORMATS, fallback: "utf8" } as const;
const OUTPUT_FORMAT = { allowed: OUTPUT_FORMATS, fallback: "auto" } as const;
const SOURCE_CHARSET = { allowed: CHARSET_FORMATS };
const TARGET_CHARSET = { allowed: CHARSET_FORMATS, fallback: "utf8" } as const;

/**
 * Only the encoder accepts empty input.
 *
 * @param name - Argument name.
 * @param value - Supplied value.
 * @param limits - Length bounds, inclusive.
 * @returns {string} The checked text.
 */
function stringArgument(
  name: string,
  value: unknown,
  limits: Readonly<{ max: number; min?: number }>,
): string {
  const { min = 1, max } = limits;
  if (value === undefined) throw new MissingOptionError(name, "must be a string");
  if (typeof value !== "string") throw new InvalidOptionError(name, value, "must be a string");
  if (value.length < min || value.length > max) {
    throw new InvalidOptionError(
      name,
      `${value.length} characters`,
      `must be ${min} to ${max} characters`,
    );
  }
  return value;
}

/**
 * Only an omitted argument gets the fallback.
 *
 * @param name - Argument name.
 * @param value - Supplied value.
 * @param choices - Allowed values and optional default.
 * @returns {T} The selected value.
 */
function enumArgument<T extends string>(
  name: string,
  value: unknown,
  choices: Readonly<{ allowed: readonly T[]; fallback?: NoInfer<T> }>,
): T {
  const { allowed, fallback } = choices;
  if (value === undefined && fallback !== undefined) return fallback;
  if (typeof value === "string" && (allowed as readonly string[]).includes(value))
    return value as T;
  const reason = `use one of ${allowed.join(", ")}`;
  if (value === undefined) throw new MissingOptionError(name, reason);
  throw new InvalidOptionError(name, value, reason);
}

/**
 * Refuses base58 text past the length the tools take, since decoding it is quadratic.
 *
 * @param info - The encoding's metadata.
 * @param length - Length of the text or input.
 */
function checkQuadratic(info: EncodingInfo, length: number): void {
  if (info.family === "base58" && length > MAX_BASE58_LENGTH) {
    throw new InvalidOptionError(
      "text",
      `${length} characters`,
      `base58 takes at most ${MAX_BASE58_LENGTH} here; real base58 strings are short`,
    );
  }
}

/**
 * Whether bytes read as text a person would want shown as text: valid UTF-8 with no control
 * characters other than tab and line breaks.
 *
 * @param bytes - Decoded bytes.
 * @returns {string | undefined} The text, or nothing.
 */
function readable(bytes: Uint8Array): string | undefined {
  const text = utf8(bytes);
  if (text === undefined) return undefined;
  return /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(text.replaceAll(/[\t\n\r]/gu, "")) ? undefined : text;
}

/**
 * Writes the non-data parts of a decoded text on one line.
 *
 * @param details - The parts.
 * @returns {string} Such as `prefix bc, witnessVersion 0`, or empty.
 */
function detailLine(details: Readonly<Record<string, string | number>>): string {
  return Object.entries(details)
    .map(([key, value]) => `${key} ${typeof value === "number" ? value : quote(value)}`)
    .join(", ");
}

/**
 * Names a reading's options after the encoding: `(hex)` for a switch, `name=value` otherwise.
 *
 * @param options - Option values.
 * @returns {string} The label with a leading space, or nothing.
 */
function optionLabel(options: Readonly<Record<string, unknown>>): string {
  const parts = Object.entries(options)
    .filter(([, value]) => value !== undefined && value !== false)
    .map(([key, value]) => (value === true ? key : `${key}=${token(String(value))}`));
  return parts.length > 0 ? ` (${parts.join(", ")})` : "";
}

/**
 * Names the options a call passed that the encoding does not take in this direction.
 *
 * @param name - Registry name.
 * @param verb - What the encoding does not do with them, such as `take`.
 * @param ignored - Option names left out.
 * @returns {string} A line to append, or nothing.
 */
function ignoredNote(name: string, verb: string, ignored: readonly string[]): string {
  return ignored.length > 0 ? `\nIgnored, ${name} does not ${verb}: ${ignored.join(", ")}` : "";
}

/**
 * Reads the `options` argument: an object, or nothing.
 *
 * @param value - The argument.
 * @returns {object} The options.
 */
function optionsArgument(value: unknown): object {
  const options = value ?? {};
  if (typeof options !== "object" || options === null || Array.isArray(options)) {
    throw new InvalidOptionError("options", options, "must be an object");
  }
  return options;
}

/** Longest value of each free text option, checked here as the schema checks it. */
const OPTION_LENGTHS: Readonly<Record<string, Readonly<{ max: number }>>> = {
  prefix: { max: MAX_PREFIX_LENGTH },
  symbols: { max: MAX_SYMBOLS_LENGTH },
  digits: { max: MAX_SYMBOLS_LENGTH },
  codebook: { max: MAX_SYMBOLS_LENGTH },
  sample: TEXT_LENGTH,
  castling: { max: MAX_FEN_FIELD_LENGTH },
  enPassant: { max: MAX_FEN_FIELD_LENGTH },
};

/** Largest value of each number option that sizes the output, as the schema caps it. */
const OPTION_MAXIMA: Readonly<Record<string, number>> = { width: MAX_TEXT_LENGTH };

/**
 * Checks a free text or sizing option, which a caller without the schema could make huge.
 *
 * @param key - Option name.
 * @param value - The value as passed.
 * @returns {string | number | boolean} The value.
 */
function optionValue(key: string, value: unknown): string | number | boolean {
  const limits = Object.hasOwn(OPTION_LENGTHS, key) ? OPTION_LENGTHS[key] : undefined;
  if (limits !== undefined && typeof value === "string") return stringArgument(key, value, limits);
  const most = Object.hasOwn(OPTION_MAXIMA, key) ? OPTION_MAXIMA[key] : undefined;
  if (most !== undefined && typeof value === "number" && value > most) {
    throw new InvalidOptionError(key, value, `must be at most ${most}`);
  }
  return value as string | number | boolean;
}

/**
 * Splits tool options into the ones an encoding declares and the rest. Strict function calling
 * fills every field of the schema, and `options` holds the fields of every encoding, so base91
 * gets a bech32 prefix and base58 a base32 alphabet. The library would refuse them; the tool
 * takes what applies and names the rest, an alphabet of another encoding as `alphabet=z`.
 *
 * @param declared - Options the chosen encoding declares in this direction.
 * @param options - The options object from the call.
 * @returns {{ taken: Record<string, string | number | boolean>; ignored: string[] }} Options to pass, names left out.
 */
function pickOptions(
  declared: readonly EncodingOption[],
  options: object,
): { taken: Record<string, string | number | boolean>; ignored: string[] } {
  const taken: Record<string, string | number | boolean> = {};
  const ignored: string[] = [];
  for (const [key, value] of Object.entries(options)) {
    if (value === undefined || value === null) continue;
    const option = declared.find((entry) => entry.name === key);
    if (!option) ignored.push(token(key));
    else if (option.choices && !option.choices.includes(String(value))) {
      ignored.push(`${token(key)}=${token(String(value))}`);
    } else taken[key] = optionValue(key, value);
  }
  return { taken, ignored };
}

/**
 * Encodes text or bytes.
 *
 * @param params - Tool arguments.
 * @returns {ToolResult<EncodeDetails>} The encoded text.
 */
export function encodingsEncode(
  params: Readonly<Record<string, unknown>>,
): ToolResult<EncodeDetails> {
  const name = stringArgument("encoding", params["encoding"], NAME_LENGTH);
  const input = stringArgument("input", params["input"], INPUT_LENGTH);
  const format: InputFormat = enumArgument("inputFormat", params["inputFormat"], INPUT_FORMAT);
  const options = optionsArgument(params["options"]);
  const encoding = create(name);
  const info = encoding.info();
  const { taken, ignored } = pickOptions(
    info.options.filter((option) => option.narrows !== true),
    options,
  );
  const bytes =
    format === "hex"
      ? hex.decode(input)
      : format === "base64"
        ? base64.decode(input)
        : new TextEncoder().encode(input);
  checkQuadratic(info, bytes.length);
  const text = encoding.encode(bytes, taken);
  if (text.length > MAX_TEXT_LENGTH * 2) {
    throw new InvalidOptionError(
      "input",
      `${bytes.length} bytes`,
      "the result is too long to return",
    );
  }
  return {
    content: [
      {
        type: "text",
        text: `${info.name} (${bytes.length} bytes):\n${text}${ignoredNote(info.name, "take", ignored)}`,
      },
    ],
    details: { encoding: info.name, text, byteLength: bytes.length },
  };
}

/**
 * Decodes text in a named encoding.
 *
 * @param params - Tool arguments.
 * @returns {ToolResult<DecodeDetails>} The bytes as text or hex.
 */
export function encodingsDecode(
  params: Readonly<Record<string, unknown>>,
): ToolResult<DecodeDetails> {
  const name = stringArgument("encoding", params["encoding"], NAME_LENGTH);
  const text = stringArgument("text", params["text"], TEXT_LENGTH);
  const wanted: OutputFormat = enumArgument("outputFormat", params["outputFormat"], OUTPUT_FORMAT);
  const options = optionsArgument(params["options"]);
  const encoding = create(name);
  const info = encoding.info();
  const { taken, ignored } = pickOptions(
    info.options.filter((option) => option.decode === true),
    options,
  );
  checkQuadratic(info, text.length);
  const { bytes, details } = encoding.decode(text, taken);
  const asText = readable(bytes);
  let format: Exclude<OutputFormat, "auto">;
  if (wanted === "auto") {
    format = asText === undefined ? "hex" : "utf8";
  } else if (wanted === "utf8" && utf8(bytes) === undefined) {
    throw new InvalidOptionError("outputFormat", "utf8", "the bytes are not valid UTF-8; use hex");
  } else {
    format = wanted;
  }
  const value =
    format === "utf8"
      ? utf8(bytes)!
      : format === "base64"
        ? base64.encode(bytes)
        : hex.encode(bytes);
  const extra = detailLine(details);
  const header = `${info.name}${optionLabel(taken)} → ${bytes.length} bytes as ${format}${extra ? ` (${extra})` : ""}:`;
  const skipped = ignoredNote(info.name, "read with", ignored);
  return {
    content: [
      { type: "text", text: `${header}\n${format === "utf8" ? quote(value) : value}${skipped}` },
    ],
    details: {
      encoding: info.name,
      options: taken,
      format,
      value,
      hex: hex.encode(bytes),
      byteLength: bytes.length,
      details,
    },
  };
}

/**
 * Names the decode options a candidate needs, a switch turned off as `no name`.
 *
 * @param options - The candidate's decode options.
 * @returns {string} The label with a leading space, or nothing.
 */
function readingLabel(options: Readonly<Record<string, string | number | boolean>>): string {
  const parts = Object.entries(options).map(([key, value]) => {
    if (typeof value === "boolean") return value ? key : `no ${key}`;
    return `${key}=${token(String(value))}`;
  });
  return parts.length > 0 ? ` (${parts.join(", ")})` : "";
}

/**
 * Writes candidates or layers as numbered lines, each with its decoded value.
 *
 * @param entries - Candidates or layers, in order.
 * @returns {string} The lines.
 */
function candidateLines(entries: readonly IdentifyCandidate[]): string {
  const lines = entries.map((candidate, index) => {
    const shown =
      candidate.text === undefined
        ? `hex ${candidate.hex.slice(0, PREVIEW_LENGTH)}${candidate.hex.length > PREVIEW_LENGTH ? "…" : ""}`
        : `text ${quote(candidate.text.slice(0, PREVIEW_LENGTH))}${candidate.text.length > PREVIEW_LENGTH ? "…" : ""}`;
    const guess = candidate.confirmed === false ? " (unconfirmed guess)" : "";
    const why = candidate.reasons.length > 0 ? `; ${candidate.reasons.join(", ")}` : "";
    const extra = detailLine(candidate.details);
    return `${index + 1}. ${candidate.encoding}${readingLabel(candidate.options ?? {})}${guess} ${candidate.confidence}${why}${extra ? `; ${extra}` : ""}\n   ${candidate.byteLength} bytes, ${shown}`;
  });
  return lines.join("\n");
}

/**
 * Shows a candidate or layer the way every tool surface reads it.
 *
 * @param candidate - The candidate, with `confirmed` when it is a peeled layer.
 * @param handsDown - Whether the next peeled layer reads its text, which then shows even with control characters.
 * @returns {IdentifyCandidate} Hex, byte count and the text when it is readable or handed down.
 */
function shownCandidate(
  candidate: EncodingCandidate | PeelLayer,
  handsDown = false,
): IdentifyCandidate {
  return {
    encoding: candidate.encoding,
    ...(candidate.options === undefined ? {} : { options: { ...candidate.options } }),
    confidence: candidate.confidence,
    reasons: candidate.reasons,
    hex: hex.encode(candidate.bytes),
    byteLength: candidate.bytes.length,
    ...(handsDown || readable(candidate.bytes) !== undefined ? { text: candidate.text! } : {}),
    details: candidate.details,
    ...("confirmed" in candidate ? { confirmed: candidate.confirmed } : {}),
  };
}

/**
 * Checks the `limit` of `encodings_identify`: candidates, or layers with `peel`.
 *
 * @param value - The value as passed.
 * @param peeling - Whether `peel` is set, which raises the default.
 * @returns {number} The limit.
 */
function identifyLimit(value: unknown, peeling: boolean): number {
  const limit = value ?? (peeling ? 10 : 5);
  if (
    typeof limit !== "number" ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > MAX_CANDIDATES
  ) {
    throw new InvalidOptionError("limit", limit, `must be an integer from 1 to ${MAX_CANDIDATES}`);
  }
  return limit;
}

/**
 * Takes the encodings off a text layer by layer.
 *
 * @param text - The text.
 * @param limit - Most layers.
 * @returns {ToolResult<IdentifyDetails>} Layers, outermost first.
 */
function peeled(text: string, limit: number): ToolResult<IdentifyDetails> {
  const layers = peel(text, { limit }).map((layer, index, all) =>
    shownCandidate(layer, index < all.length - 1),
  );
  const body =
    layers.length === 0
      ? "No layer to take off: nothing decodes this text to readable text or past a checksum."
      : `${layers.length} layer${layers.length === 1 ? "" : "s"}, outermost first:\n${candidateLines(layers)}`;
  return { content: [{ type: "text", text: body }], details: { candidates: [], layers } };
}

/**
 * Ranks the encodings a text decodes in, or with `peel` takes them off layer by layer.
 *
 * @param params - Tool arguments.
 * @returns {ToolResult<IdentifyDetails>} Candidates best first, or layers outermost first.
 */
export function encodingsIdentify(
  params: Readonly<Record<string, unknown>>,
): ToolResult<IdentifyDetails> {
  const text = stringArgument("text", params["text"], TEXT_LENGTH);
  const peeling = params["peel"] ?? false;
  if (typeof peeling !== "boolean") {
    throw new InvalidOptionError("peel", peeling, "must be a boolean");
  }
  return identifyAnswer(text, { peel: peeling, limit: identifyLimit(params["limit"], peeling) });
}

/**
 * The answer of `encodings_identify` for checked arguments; the CLI calls it without the tool's caps.
 *
 * @param text - The text.
 * @param options - Whether to peel, and the most candidates or layers.
 * @returns {ToolResult<IdentifyDetails>} Candidates best first, or layers outermost first.
 */
export function identifyAnswer(
  text: string,
  options: Readonly<{ peel: boolean; limit: number }>,
): ToolResult<IdentifyDetails> {
  const { limit } = options;
  if (options.peel) return peeled(text, limit);
  const candidates = identify(text, { limit }).map((candidate) => shownCandidate(candidate));
  const body =
    candidates.length === 0
      ? "No encoding decodes this text to anything but itself."
      : candidateLines(candidates);
  return { content: [{ type: "text", text: body }], details: { candidates } };
}

/**
 * Says which direction takes an option besides encoding, for the option lines of `info`.
 *
 * @param option - The option.
 * @returns {string} `, decode only`, `, decode too` or nothing.
 */
function optionScope(option: EncodingOption): string {
  if (option.narrows === true) return ", decode only";
  return option.decode === true ? ", decode too" : "";
}

/**
 * Lists encodings, or shows one.
 *
 * @param params - Tool arguments.
 * @returns {ToolResult<InfoDetails>} The metadata.
 */
export function encodingsInfo(params: Readonly<Record<string, unknown>>): ToolResult<InfoDetails> {
  if (params["encoding"] !== undefined) {
    const info = create(stringArgument("encoding", params["encoding"], NAME_LENGTH)).info();
    const options = info.options.map(
      (option) =>
        `  ${option.name} (${option.type}${option.required ? ", required" : ""}${option.default === undefined ? "" : `, default ${JSON.stringify(option.default)}`}${optionScope(option)}): ${option.description}`,
    );
    const lines = [
      `${info.name}: ${info.label}`,
      info.description,
      `Family: ${info.family}. Standard: ${info.standard}.`,
      `Alphabet: ${info.alphabet}`,
      `Checksum: ${info.checksum ? "yes" : "no"}. Padding: ${info.padding ? "yes" : "no"}.`,
      ...(options.length > 0 ? ["Options:", ...options] : ["No options."]),
    ];
    return { content: [{ type: "text", text: lines.join("\n") }], details: { encodings: [info] } };
  }
  const family =
    params["family"] === undefined
      ? undefined
      : stringArgument("family", params["family"], NAME_LENGTH);
  const infos = encodingInfos(family);
  if (infos.length === 0) {
    const families = [...new Set(encodingInfos().map((info) => info.family))];
    throw new InvalidOptionError("family", family, `use one of ${families.join(", ")}`);
  }
  const lines = infos.map(
    (info) =>
      `${info.name} [${info.family}] ${info.description}${info.options.length > 0 ? ` (options: ${info.options.map((option) => option.name).join(", ")})` : ""}`,
  );
  return { content: [{ type: "text", text: lines.join("\n") }], details: { encodings: infos } };
}

/**
 * Reads text as bytes in one character set and writes the bytes in another.
 *
 * @param params - Tool arguments.
 * @returns {ToolResult<CharsetConvertDetails>} The converted text.
 */
export function encodingsCharsetConvert(
  params: Readonly<Record<string, unknown>>,
): ToolResult<CharsetConvertDetails> {
  const text = stringArgument("text", params["text"], TEXT_LENGTH);
  const from = enumArgument("from", params["from"], SOURCE_CHARSET);
  const to = enumArgument("to", params["to"], TARGET_CHARSET);
  const bytes = textBytes(text, from);
  const value = bytesText(bytes, to);
  if (value.length > MAX_TEXT_LENGTH * 2) {
    throw new InvalidOptionError(
      "text",
      `${bytes.length} bytes`,
      "the result is too long to return",
    );
  }
  const shownValue = to === "hex" || to === "base64" ? value : quote(value);
  return {
    content: [{ type: "text", text: `${from} → ${bytes.length} bytes → ${to}:\n${shownValue}` }],
    details: { from, to, text: value, hex: hex.encode(bytes), byteLength: bytes.length },
  };
}
