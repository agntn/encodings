import { requireBytes } from "./bytes.ts";
import { DecodeError, EncodingError, InvalidOptionError } from "./errors.ts";

interface Header {
  readonly field: number;
  readonly tagBytes?: number;
}

/** Only a padded varint needs its width written down. */
export type ProtobufField = Header &
  (
    | { readonly wire: 0; readonly value: bigint; readonly valueBytes?: number }
    | { readonly wire: 1 | 5; readonly value: Uint8Array }
    | { readonly wire: 2; readonly value: Uint8Array | Message; readonly lengthBytes?: number }
  );

type Message = readonly ProtobufField[];

/** Options for `protobuf.decode`. */
export interface ProtobufDecodeOptions {
  /** Try nonempty length-delimited fields as messages. Defaults to true. */
  readonly nested?: boolean;
}

const MAX_SIZE = 2 ** 31 - 1;
const MAX_FIELD = 2 ** 29 - 1;
const MAX_VARINT = (1n << 64n) - 1n;

/** A failed guess inside a bytes field isn't a decoding error. */
interface Fault {
  readonly index: number;
  readonly reason: string;
}

/** Reads one level. A child can't borrow bytes from the next field. */
class Reader {
  private readonly bytes: Uint8Array;
  private at = 0;

  constructor(bytes: Uint8Array) {
    this.bytes = bytes;
  }

  private varint(bits: 31 | 32 | 64): bigint | Fault {
    let value = 0n;
    for (let shift = 0; ; shift += 7) {
      const byte = this.bytes[this.at];
      if (byte === undefined) return { index: this.at, reason: "truncated varint" };
      if (shift + 7 >= bits && byte >= 2 ** (bits - shift)) {
        return { index: this.at, reason: `varint exceeds ${bits} bits` };
      }
      this.at++;
      value |= BigInt(byte & 0x7f) << BigInt(shift);
      if (byte < 0x80) return value;
    }
  }

  private padded(start: number): boolean {
    return this.at > start + 1 && this.bytes[this.at - 1] === 0;
  }

  private field(): ProtobufField | Fault {
    const index = this.at;
    const tag = this.varint(32);
    if (typeof tag !== "bigint") return tag;
    const field = Number(tag) >>> 3;
    if (field === 0) return { index, reason: "field number zero" };
    const header = this.padded(index) ? { field, tagBytes: this.at - index } : { field };
    const wire = Number(tag) & 7;
    if (wire === 0) return this.integer(header);
    if (wire === 2) return this.delimited(header);
    if (wire !== 1 && wire !== 5) return { index, reason: `unsupported wire type ${wire}` };
    return this.fixed({ ...header, wire }, index);
  }

  private fixed(header: Header & { readonly wire: 1 | 5 }, index: number): ProtobufField | Fault {
    const width = header.wire === 1 ? 8 : 4;
    const end = this.at + width;
    if (end > this.bytes.length) return { index, reason: `truncated fixed${width * 8}` };
    const value = this.bytes.subarray(this.at, end);
    this.at = end;
    return { ...header, value };
  }

  private integer(header: Header): ProtobufField | Fault {
    const start = this.at;
    const value = this.varint(64);
    if (typeof value !== "bigint") return value;
    return this.padded(start)
      ? { ...header, wire: 0, value, valueBytes: this.at - start }
      : { ...header, wire: 0, value };
  }

  private delimited(header: Header): ProtobufField | Fault {
    const index = this.at;
    const length = this.varint(31);
    if (typeof length !== "bigint") return length;
    const end = this.at + Number(length);
    if (end > this.bytes.length) return { index, reason: "length runs past the end" };
    const value = this.bytes.subarray(this.at, end);
    const lengthBytes = this.at - index;
    const padded = this.padded(index);
    this.at = end;
    return padded ? { ...header, wire: 2, value, lengthBytes } : { ...header, wire: 2, value };
  }

  read(): ProtobufField[] | Fault {
    const fields: ProtobufField[] = [];
    while (this.at < this.bytes.length) {
      const item = this.field();
      if ("reason" in item) return item;
      fields.push(item);
    }
    return fields;
  }
}

function isMessage(value: ProtobufField["value"]): value is Message {
  return Array.isArray(value);
}

function unpack(bytes: Uint8Array, options: ProtobufDecodeOptions): ProtobufField[] {
  const root = new Reader(bytes).read();
  if ("reason" in root) {
    throw new DecodeError("protobuf", `${root.reason} at index ${root.index}`, root.index);
  }
  if (options.nested === false) return root;
  const pending = [root];
  for (let fields = pending.pop(); fields; fields = pending.pop()) {
    for (const [index, item] of fields.entries()) {
      if (item.wire !== 2 || isMessage(item.value) || !item.value.length) continue;
      const value = new Reader(item.value).read();
      if ("reason" in value) continue;
      fields[index] = { ...item, value };
      pending.push(value);
    }
  }
  return root;
}

function varintSize(value: bigint, bytes?: number): number {
  if (typeof value !== "bigint" || value < 0n || value > MAX_VARINT) {
    throw new EncodingError("protobuf: a varint takes an unsigned 64-bit bigint");
  }
  let size = 1;
  for (let rest = value; rest >= 128n; rest >>= 7n) size++;
  if (bytes === undefined) return size;
  if (!Number.isInteger(bytes) || bytes < size || bytes > 10) {
    throw new EncodingError(`protobuf: expected a varint width from ${size} to 10 bytes`);
  }
  return bytes;
}

function prefixSize(value: number, bytes?: number): number {
  const size = varintSize(BigInt(value), bytes);
  if (size > 5) throw new EncodingError("protobuf: tags and lengths take at most five bytes");
  return size;
}

function checkField(item: ProtobufField | undefined): asserts item is ProtobufField {
  if (!item || !Number.isInteger(item.field) || item.field < 1 || item.field > MAX_FIELD) {
    throw new EncodingError(`protobuf: expected a field number from 1 to ${MAX_FIELD}`);
  }
}

function tagOf(item: ProtobufField): number {
  return item.field * 8 + item.wire;
}

/** A shared message only needs measuring once. */
class Writer {
  private readonly sizes = new Map<Message, number>();
  private readonly out: Uint8Array;
  private at = 0;

  constructor(fields: Message) {
    const size = this.measure(fields);
    try {
      this.out = new Uint8Array(size);
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      throw new EncodingError(`protobuf: can't allocate ${size} bytes for the message`);
    }
  }

  private payloadSize(item: ProtobufField): number {
    if (item.wire === 0) return varintSize(item.value, item.valueBytes);
    if (item.wire === 2) {
      const size = this.length(item.value);
      return prefixSize(size, item.lengthBytes) + size;
    }
    if (item.wire !== 1 && item.wire !== 5) {
      throw new EncodingError("protobuf: expected wire type 0, 1, 2 or 5");
    }
    const width = item.wire === 1 ? 8 : 4;
    requireBytes("protobuf: fixed field", item.value);
    if (item.value.length !== width) {
      throw new EncodingError(`protobuf: fixed${width * 8} takes ${width} bytes`);
    }
    return width;
  }

  private length(value: Uint8Array | Message): number {
    if (!isMessage(value)) {
      requireBytes("protobuf: length-delimited field", value);
      return value.length;
    }
    const size = this.sizes.get(value)!;
    if (size < 0) throw new EncodingError("protobuf: a message contains itself");
    return size;
  }

  private measure(root: Message): number {
    this.sizes.set(root, -1);
    const stack = [{ fields: root, next: 0, size: 0 }];
    for (let frame = stack.at(-1); frame; frame = stack.at(-1)) {
      if (frame.next === frame.fields.length) {
        this.sizes.set(frame.fields, frame.size);
        stack.pop();
        continue;
      }
      const item = frame.fields[frame.next];
      checkField(item);
      if (item.wire === 2 && isMessage(item.value) && !this.sizes.has(item.value)) {
        this.sizes.set(item.value, -1);
        stack.push({ fields: item.value, next: 0, size: 0 });
        continue;
      }
      frame.size += this.payloadSize(item) + prefixSize(tagOf(item), item.tagBytes);
      if (frame.size > MAX_SIZE) throw new EncodingError("protobuf: message must be under 2 GiB");
      frame.next++;
    }
    return this.sizes.get(root)!;
  }

  private varint(value: bigint, width = 1): void {
    const last = this.at + width - 1;
    let rest = value;
    while (rest >= 128n || this.at < last) {
      this.out[this.at++] = Number(rest & 0x7fn) | 0x80;
      rest >>= 7n;
    }
    this.out[this.at++] = Number(rest);
  }

  write(root: Message): Uint8Array {
    const stack = [root.values()];
    for (let fields = stack.at(-1); fields; fields = stack.at(-1)) {
      const next = fields.next();
      if (next.done) {
        stack.pop();
        continue;
      }
      const item = next.value;
      this.varint(BigInt(tagOf(item)), item.tagBytes);
      if (item.wire === 0) {
        this.varint(item.value, item.valueBytes);
        continue;
      }
      if (item.wire === 2) this.varint(BigInt(this.length(item.value)), item.lengthBytes);
      if (isMessage(item.value)) {
        stack.push(item.value.values());
      } else {
        this.out.set(item.value, this.at);
        this.at += item.value.length;
      }
    }
    return this.out;
  }
}

/** Protobuf fields in wire order, duplicates and all. */
export const protobuf = {
  /**
   * Writes the fields without sorting or merging them.
   * @param fields - One message.
   * @returns {Uint8Array} The wire bytes.
   * @throws {EncodingError} For invalid or cyclic messages.
   */
  encode(fields: Message): Uint8Array {
    if (!Array.isArray(fields)) throw new EncodingError("protobuf: expected an array of fields");
    return new Writer(fields).write(fields);
  },

  /**
   * Reads one message. Byte fields are views into the input.
   * @param bytes - The wire bytes.
   * @param options - Whether to try nested messages.
   * @returns {ProtobufField[]} Fields in wire order.
   * @throws {DecodeError} At the first invalid field.
   * @throws {InvalidOptionError} For invalid nesting options.
   */
  decode(bytes: Uint8Array, options: ProtobufDecodeOptions = {}): ProtobufField[] {
    requireBytes("protobuf: decode", bytes);
    if (bytes.length > MAX_SIZE) throw new DecodeError("protobuf", "message must be under 2 GiB");
    if (options === null || typeof options !== "object" || Array.isArray(options)) {
      throw new InvalidOptionError("options", options, "expected an object");
    }
    if (options.nested !== undefined && typeof options.nested !== "boolean") {
      throw new InvalidOptionError("nested", options.nested, "expected true or false");
    }
    return unpack(bytes, options);
  },
} as const;
