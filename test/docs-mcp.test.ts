import type {
  ToolkitServerCard,
  ToolkitTool,
} from "../docs/node_modules/@agntn/tools/dist/toolkit.mjs";
import { Client as SiteClient } from "../docs/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js";
import { InMemoryTransport as SiteTransport } from "../docs/node_modules/@modelcontextprotocol/sdk/dist/esm/inMemory.js";
import { McpServer } from "../docs/node_modules/@modelcontextprotocol/sdk/dist/esm/server/mcp.js";
import type { CallToolResult } from "../docs/node_modules/@modelcontextprotocol/sdk/dist/esm/types.js";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { callTool, toolListings } from "../src/mcp.ts";
import { serverInfo } from "../src/server-info.ts";

/* What the handler asked the Docus page tools for, one entry per request. */
const pageToolRequests = vi.hoisted((): unknown[] => []);

/* The toolkit's entry pulls in Nitro, so the handler gets its page tools and options here. */
vi.mock(
  "../docs/node_modules/@nuxtjs/mcp-toolkit/dist/runtime/server/mcp/definitions/index.js",
  () => ({
    defineMcpHandler: (options: unknown) => options,
    getMcpTools: async (options: unknown) => {
      pageToolRequests.push(options);
      return [{ name: "list-pages" }, { name: "get-page" }];
    },
  }),
);

/* Stands in for the h3 event of one `/mcp` request. */
const siteEvent = { path: "/mcp" };

const openConnections: Array<{ close(): Promise<void> }> = [];

afterEach(async () => {
  vi.unstubAllGlobals();
  await Promise.all(openConnections.splice(0).map((connection) => connection.close()));
  pageToolRequests.length = 0;
});

/* What `server/mcp/index.ts` serves for one request, Docus page tools included. */
async function siteTools(): Promise<ReadonlyArray<Readonly<ToolkitTool>>> {
  const { default: handler } = await import("../docs/server/mcp/index.ts");
  const { tools } = handler;
  if (typeof tools !== "function") throw new TypeError("the handler should resolve its tools");
  return (await tools(siteEvent as never)) as ToolkitTool[];
}

/* An SDK client on every encoding tool, through the same SDK copy the worker runs. */
async function siteClient(): Promise<SiteClient> {
  const server = new McpServer({ name: "encodings-docs", version: "0.0.0" });
  for (const tool of await siteTools()) {
    if (!tool.name.startsWith("encodings_")) continue;
    const handler = tool.handler as (args: unknown) => Promise<CallToolResult>;
    server.registerTool(tool.name, tool as never, handler);
  }
  const [clientTransport, serverTransport] = SiteTransport.createLinkedPair();
  const client = new SiteClient({ name: "encodings-docs-test", version: "0.0.0" });
  openConnections.push(client, server);
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  return client;
}

describe("docs MCP tools", () => {
  it("advertises the same tools on the discovery card and at /mcp", async () => {
    const homepage = "https://encodings.agntn.dev";
    const card = {
      serverInfo: { name: "@agntn/encodings", homepage },
      tools: [{ name: "list-pages" }, { name: "get-page" }],
    };
    vi.stubGlobal("defineNitroPlugin", (plugin: (app: unknown) => void) => plugin);
    // A static import would run before Nitro's global exists.
    const file = "../docs/server/plugins/server-card.ts";
    const { default: plugin } = (await import(file)) as { default: (app: unknown) => void };
    plugin({
      hooks: {
        hook(name: string, apply: (event: unknown, card: Readonly<ToolkitServerCard>) => void) {
          if (name === "agent-discovery:mcp-server-card") apply(siteEvent, card);
        },
      },
    });

    expect(card.tools.map((tool) => tool.name)).toEqual(
      (await siteTools()).map((tool) => tool.name),
    );
    expect(card.serverInfo).toMatchObject({
      name: serverInfo.name,
      description: serverInfo.description,
      icons: serverInfo.icons,
      homepage,
    });
  });

  it("serves every tool `encodings mcp` lists after the Docus page tools", async () => {
    expect((await siteTools()).map((tool) => tool.name)).toEqual([
      "list-pages",
      "get-page",
      ...toolListings.map((tool) => tool.name),
    ]);
    expect(pageToolRequests).toStrictEqual([{ event: siteEvent }]);
  });

  it("lists the names, titles, annotations and input schemas `encodings mcp` lists", async () => {
    const { tools } = await (await siteClient()).listTools();
    expect(
      tools.map(({ name, title, description, annotations, inputSchema }) => ({
        name,
        title,
        description,
        annotations,
        inputSchema,
      })),
    ).toEqual(
      toolListings.map(({ name, title, description, annotations, inputSchema }) => ({
        name,
        title,
        description,
        annotations,
        inputSchema: { $schema: "http://json-schema.org/draft-07/schema#", ...inputSchema },
      })),
    );
  });

  it("answers like `encodings mcp`, a typo in the arguments included", async () => {
    const client = await siteClient();
    const args = { encoding: "base58", text: "2NEpo7TZRRrLZSi2U" };
    const served = await client.callTool({ name: "encodings_decode", arguments: args });
    expect(served.isError).toBeFalsy();
    expect(served.content).toEqual((await callTool("encodings_decode", args)).content);

    const typo = { encodng: "base58", input: "Hello World!" };
    const refused = await client.callTool({ name: "encodings_encode", arguments: typo });
    expect(refused.isError).toBe(true);
    expect(refused.content).toEqual((await callTool("encodings_encode", typo)).content);
  });

  it("reads a call without arguments as `{}`, like `encodings mcp`", async () => {
    const client = await siteClient();
    const served = await client.callTool({ name: "encodings_info" });
    expect(served.isError).toBeFalsy();
    expect(served.content).toEqual((await callTool("encodings_info", {})).content);

    const required = await client.callTool({ name: "encodings_decode" });
    expect(required.isError).toBe(true);
    expect(required.content).toEqual((await callTool("encodings_decode", {})).content);
  });
});
