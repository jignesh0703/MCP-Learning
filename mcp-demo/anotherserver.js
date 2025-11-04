const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const { ListToolsRequestSchema, CallToolRequestSchema } = require('@modelcontextprotocol/sdk/types.js');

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

// Define tools
const tools = {
  hello: {
    name: 'hello',
    description: 'Prints Hello World',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Optional name to greet',
        },
      },
    },
    handler: async (args) => {
      const name = args?.name || 'World';
      const message = `Hello ${name}!`;
      console.error(`[Server] ${message}`);
      return { text: [{ type: 'text', text: message }] };
    },
  },
  add: {
    name: 'add',
    description: 'Adds two numbers',
    inputSchema: {
      type: 'object',
      properties: {
        a: { type: 'number', description: 'First number' },
        b: { type: 'number', description: 'Second number' },
      },
    },
    handler: async (args) => {
      const sum = (args?.a || 0) + (args?.b || 0);
      const message = `Result: ${sum}`;
      console.error(`[Server] ${message}`);
      return { content: [{ type: 'text', text: message }] };
    },
  },
  reverse: {
    name: 'reverse',
    description: 'Reverses a string',
    inputSchema: {
      type: 'object',
      properties: {
        text: { type: 'string', description: 'Text to reverse' },
      },
    },
    handler: async (args) => {
      const reversed = (args?.text || '').split('').reverse().join('');
      console.error(`[Server] Reversed: ${reversed}`);
      return { content: [{ type: 'text', text: reversed }] };
    },
  },
};

// Register list tools handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: Object.values(tools).map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) };
});

// Register call tool handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const toolName = request.params.name;
  const tool = tools[toolName];

  if (!tool) throw new Error(`Unknown tool: ${toolName}`);

  return await tool.handler(request.params.arguments);
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('[Server] MCP Server started with multiple tools');
}

main().catch((error) => {
  console.error('[Server] Fatal error:', error);
  process.exit(1);
});
