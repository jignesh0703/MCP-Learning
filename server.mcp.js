// import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
// import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

// // Create MCP server
// const server = new McpServer(
//   {
//     name: 'demo-server',
//     version: '1.0.0'
//   },
//   {
//     tools: {
//       helloWorld: {
//         description: 'print hello world',
//         parameter: {},
//         handler: () => {
//           console.log('Hello World!');
//         }
//       }
//     },
//     transports: [
//       new StreamableHTTPServerTransport({ port: 3000 })
//     ]
//   }
// );

// setInterval(() => {
//   console.log("🟢 MCP Server is alive...");
// }, 5000);

// server.js


import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

console.log("🚀 Starting MCP HTTP Server...");

// Create MCP server
const server = new McpServer({
  name: "basic-http-server",
  version: "1.0.0",
});

// Add "sayHello" tool with proper error throwing
server.tool(
  "sayHello",
  {
    name: z.string().optional().describe("The name of the person to greet"),
  },
  async ({ name = "Jigs" }) => {
    if (!name || typeof name !== "string") {
      // Throw error, MCP transport will return HTTP 400
      throw new Error("Invalid 'name' parameter. Must be a string.");
    }
    return { message: `Hello, ${name}! 👋` };
  }
);

// Use StreamableHTTPServerTransport with port only
const transport = new StreamableHTTPServerTransport({ port: 3000 });

// Connect server to transport
await server.connect(transport);

console.log("✅ MCP HTTP Server running on http://localhost:3000");

// Keep the server alive
setInterval(() => console.log("🟢 MCP Server is alive..."), 5000);






const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');

// Create MCP server instance
const server = new Server(
  {
    name: 'hello-world-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define a "hello" tool
server.setRequestHandler('tools/list', async () => {
  return {
    tools: [
      {
        name: 'hello',
        description: 'Prints Hello World message',
        inputSchema: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Name to greet (optional)',
            },
          },
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler('tools/call', async (request) => {
  const { name, arguments: args } = request.params;

  if (name === 'hello') {
    const personName = args?.name || 'World';
    return {
      content: [
        {
          type: 'text',
          text: `Hello ${personName}! 👋`,
        },
      ],
    };
  }

  throw new Error(`Unknown tool: ${name}`);
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Hello World MCP Server running on stdio');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});