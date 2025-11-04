// server.js
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// Force stdout flush (important on Windows)
if (process.stdout._handle && process.stdout._handle.setBlocking) {
  process.stdout._handle.setBlocking(true);
}

const server = new McpServer(
  {
    name: "hello-world-mcp",
    version: "1.0.0"
  },
  {
    tools: {
      sayHello: {
        description: "Says Hello",
        parameters: z.object({ name: z.string().optional() }),
        handler: async ({ name }) => {
          console.log("sayHello called with:", name);
          return { message: `Hello, ${name || "World"} 👋` };
        },
      },
    },
  }
);

await server.connect(new StdioServerTransport());
console.log("✅ MCP Server ready");

// Keep process alive
await new Promise(() => { });
