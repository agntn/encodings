import type { ExtensionAPI, ExtensionContext, ToolDefinition } from "@oh-my-pi/pi-coding-agent";

type RenderTheme = Parameters<NonNullable<ToolDefinition["renderCall"]>>[2];

/** The adapter only wraps the JSON Schema in `Type.Unsafe`; this hands it back as it came. */
const typebox = { Type: { Unsafe: (schema: unknown) => schema } };

/**
 * Builds a test double of a host object from typed stubs. Reading a member the
 * test did not stub throws with its name, so an extension that starts using
 * another host field fails loudly instead of reading `undefined`.
 *
 * Symbol keys and `then` pass through, because `await`, Promise resolution and
 * the test runner's formatter probe them on any object.
 *
 * @param name - Label used in the error, such as `ExtensionAPI`.
 * @param stubs - The members the code under test is expected to use.
 * @returns {T} The stubs behind a proxy that rejects every other member.
 */
export function strictDouble<T extends object>(name: string, stubs: Partial<T>): T {
  return new Proxy(stubs, {
    get(target, key, receiver) {
      if (typeof key === "symbol" || key === "then" || Reflect.has(target, key)) {
        return Reflect.get(target, key, receiver);
      }
      throw new Error(`${name}.${key} is not stubbed in the OMP test host`);
    },
  }) as T;
}

export interface OmpTestHost {
  /** Tools the extension registered, keyed by name. */
  readonly tools: ReadonlyMap<string, ToolDefinition>;
  /** Labels the extension set through `setLabel`, in call order. */
  readonly labels: readonly string[];
  /** Returns the registered tool, or throws when the extension did not register it. */
  tool(name: string): ToolDefinition;
}

/**
 * Runs an OMP extension factory against a strict host double. The package
 * root cannot load under Node (it ships TypeScript inside `node_modules`), so
 * this stands in for OMP's loader with only the members the template uses:
 * the injected `typebox` facade, `setLabel` and `registerTool`.
 *
 * @param extension - The extension's default export.
 * @returns {Promise<OmpTestHost>} The registered tools and labels.
 */
export async function registerOmpExtension(
  extension: (pi: ExtensionAPI) => void | Promise<void>,
): Promise<OmpTestHost> {
  const tools = new Map<string, ToolDefinition>();
  const labels: string[] = [];

  await extension(
    strictDouble<ExtensionAPI>("ExtensionAPI", {
      typebox: typebox as unknown as ExtensionAPI["typebox"],
      setLabel(label) {
        labels.push(label);
      },
      registerTool(tool) {
        // The host keeps tools with their parameter type erased, the way a test
        // calls them: with arguments that may break the schema on purpose.
        tools.set(tool.name, tool as ToolDefinition);
      },
    }),
  );

  return {
    tools,
    labels,
    tool(name) {
      const tool = tools.get(name);
      if (!tool) {
        throw new Error(`The extension did not register ${name}`);
      }
      return tool;
    },
  };
}

/** A context with no UI and so no `ask`: a tool that reads anything else fails by name. */
export const ompToolContext = strictDouble<ExtensionContext>("ExtensionContext", {
  hasUI: false,
  ui: undefined,
});

/** OMP 19.2 moved glyphs under `symbols`. Keep status names visible in the rows. */
const symbols = strictDouble<RenderTheme["symbols"]>("Theme.symbols", {
  symbol(key: string) {
    if (key === "format.bracketLeft") return "[";
    if (key === "format.bracketRight") return "]";
    if (key === "sep.dot") return " | ";
    return key;
  },
  spinnerFrames: ["frame-0", "frame-1"],
});

export const ompTestTheme = strictDouble<RenderTheme>("Theme", {
  fg: (color, text) => `${color}(${text})`,
  symbols,
});
