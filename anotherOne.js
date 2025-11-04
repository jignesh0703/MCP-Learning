import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

// Create MCP server
const server = new Server(
  {
    name: "hello-world-mcp",
    version: "1.0.0",
  },
  {
    tools: {
      sayHello: {
        description: "Prints Hello World",
        parameters: {},
        handler: async () => {
          console.log("Hello World");
          return { message: "Hello World" };
        },
      },
    },
  }
);

// Start the server using stdio transport
await server.connect(new StdioServerTransport());

console.error("🚀 MCP Server running... waiting for client connection");
