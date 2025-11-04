const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');

async function main() {
  console.log('[Client] Starting MCP Client...');

  // Create client instance
  const client = new Client(
    {
      name: 'hello-world-client',
      version: '1.0.0',
    },
    {
      capabilities: {},
    }
  );

  // Create transport that will spawn the server process
  const transport = new StdioClientTransport({
    command: 'node',
    args: ['server.js'],
  });

  // Connect to server
  await client.connect(transport);
  console.log('[Client] Connected to server');

  // List available tools
  const tools = await client.listTools();
  console.log('[Client] Available tools:', tools.tools.map(t => t.name));

  // Call the hello tool without arguments
  console.log('[Client] Calling hello tool...');
  const result = await client.callTool({
    name: 'hello',
    arguments: {},
  });
  
  console.log('[Client] Response:', result.content[0].text);

  // Call the hello tool with a custom name
  // console.log('[Client] Calling hello tool with custom name...');
  // const result2 = await client.callTool({
  //   name: 'hello',
  //   arguments: { name: 'MCP' },
  // });
  
  // console.log('[Client] Response:', result2.content[0].text);

  // Clean up
  await client.close();
  console.log('[Client] Done!');
}

main().catch((error) => {
  console.error('[Client] Error:', error);
  process.exit(1);
});