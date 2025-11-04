import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

async function main() {
  const server = new McpServer({
    name: "demo-server",
    version: "1.0.0",
  });

  // Register a tool named “add”
  server.registerTool(
    "add",
    {
      title: "Addition Tool",
      description: "Add two numbers",
      inputSchema: { a: z.number(), b: z.number() },
    },
    async ({ a, b }) => {
      const sum = a + b;
      return {
        content: [{ type: "text", text: String(sum) }],
        structuredContent: { result: sum },
      };
    }
  );

  // Use STDIO transport (for testing)
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.log("MCP server running (stdio mode)");
}

main().catch(err => {
  console.error("Server crashed:", err);
  process.exit(1);
});
