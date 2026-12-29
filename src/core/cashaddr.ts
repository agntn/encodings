import { CHARSET, fromWordsUnsafe, readWords, toWords } from "./bech32.ts";
import { requireBytes, requireText } from "./bytes.ts";
import {
  ChecksumError,
  DecodeError,
  EncodingError,
  InvalidOptionError,
  MissingOptionError,
  named,
} from "./errors.ts";

/** CashAddr's 40-bit BCH generators. */
const GENERATORS = [0x98f2bc8e61n, 0x79b76d99e2n, 0xf33e5fb3c4n, 0xae2eabe2a8n, 0x1e4f43e470n];

/**
 * Folds one 5-bit word into the remainder.
 * @param remainder - Previous 40 bits.
 * @param word - Next five bits.
 * @returns {bigint} Updated remainder.
 */
function step(remainder: bigint, word: number): bigint {
  const top = Number(remainder >> 35n);
  let next = ((remainder & 0x07ffffffffn) << 5n) ^ BigInt(word);
  for (let bit = 0; bit < 5; bit++) {
    if ((top >>> bit) & 1) next ^= GENERATORS[bit]!;
  }
  return next;
}

/**
 * The prefix counts even when the colon goes missing.
 * @param prefix - Lowercase network name.
 * @param words - Data followed by eight checksum words or zeros.
 * @returns {bigint} Zero for a matching checksum.
 */
function polymod(prefix: string, words: readonly number[]): bigint {
  let remainder = 1n;
  for (let i = 0; i < prefix.length; i++) remainder = step(remainder, prefix.codePointAt(i)! & 31);
  remainder = step(remainder, 0);
  for (const word of words) remainder = step(remainder, word);
  return remainder ^ 1n;
}

/**
 * Checks the caller's prefix before folding case.
 * @param prefix - Network name.
 * @returns {string} Lowercase prefix.
 */
function checkedPrefix(prefix: string): string {
  if (typeof prefix !== "string" || !/^(?:[a-z]+|[A-Z]+)$/u.test(prefix)) {
    throw new InvalidOptionError(
      "prefix",
      prefix,
      "use ASCII letters, all lowercase or all uppercase",
    );
  }
  return prefix.toLowerCase();
}

/**
 * A supplied network must agree with the written one.
 * @param prefix - Lowercase prefix, empty if omitted.
 * @param expected - Network the caller requested.
 * @param text - Original spelling for errors.
 * @returns {string} Prefix to check.
 */
function networkPrefix(prefix: string, expected: string | undefined, text: string): string {
  const bad = prefix.search(/[^a-z]/u);
  if (bad !== -1) {
    throw new DecodeError("cashaddr", `${named(text[bad]!)} at index ${bad} is not a letter`, bad);
  }
  if (prefix && expected !== undefined && prefix !== expected) {
    throw new DecodeError("cashaddr", "prefix does not match the requested network");
  }
  return prefix || expected!;
}

/** CashAddr leaves the version byte to the chain. */
export const cashaddr = {
  /**
   * Writes lowercase CashAddr, prefix included.
   * @param prefix - Network name, without the colon.
   * @param bytes - Version byte, then payload.
   * @returns {string} The checksummed text.
   */
  encode(prefix: string, bytes: Uint8Array): string {
    requireBytes("cashaddr: encode", bytes);
    const network = checkedPrefix(prefix);
    if (bytes.length === 0) throw new EncodingError("cashaddr: missing version byte");
    const words = toWords(bytes);
    let out = `${network}:`;
    for (const word of words) out += CHARSET[word];
    words.push(0, 0, 0, 0, 0, 0, 0, 0);
    const checksum = polymod(network, words);
    for (let shift = 35n; shift >= 0n; shift -= 5n)
      out += CHARSET[Number((checksum >> shift) & 31n)];
    return out;
  },

  /**
   * Checks the prefix and checksum without guessing the network.
   * @param text - CashAddr in one case.
   * @param expectedPrefix - Required when omitted from the text.
   * @returns {{ prefix: string; bytes: Uint8Array }} Lowercase prefix and bytes, version first.
   */
  decode(text: string, expectedPrefix?: string): { prefix: string; bytes: Uint8Array } {
    requireText("cashaddr: decode", text);
    const separator = text.indexOf(":");
    const expected = expectedPrefix === undefined ? undefined : checkedPrefix(expectedPrefix);
    if (separator === -1 && expected === undefined) {
      throw new MissingOptionError("prefix", "supply the network for a prefixless CashAddr");
    }
    if (separator === 0) throw new DecodeError("cashaddr", "no prefix before the colon");
    if (text.length - separator - 1 < 10) {
      throw new DecodeError("cashaddr", "need a version byte and eight checksum characters");
    }
    const { prefix, words } = readWords("cashaddr", text, separator);
    const network = networkPrefix(prefix, expected, text);
    if (polymod(network, words) !== 0n) throw new ChecksumError("cashaddr");
    words.length -= 8;
    const bytes = fromWordsUnsafe(words);
    if (!bytes) throw new DecodeError("cashaddr", "invalid padding after the last byte");
    return { prefix: network, bytes };
  },
} as const;
