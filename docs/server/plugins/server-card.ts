import { serverCardHook } from "@agntn/tools/toolkit";
import { serverInfo } from "../../../src/server-info.ts";
import { encodingTools } from "../../../src/tools.ts";

/** Docus finds the page tools but misses the codecs added at request time. */
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook("agent-discovery:mcp-server-card", serverCardHook(serverInfo, encodingTools));
});
