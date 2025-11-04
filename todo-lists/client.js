const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');
const readline = require('readline');

let client;

// Create readline interface
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function startChat() {
    console.log('\n🚀 Task Manager - Natural Language Interface');
    console.log('Type "help" for available commands\n');

    const prompt = () => {
        rl.question('You :', async (input) => {
            const trimmed = input.trim().toLowerCase();

            if (trimmed === 'exit' || trimmed === 'quit') {
                await client.close();
                console.log('\n👋 Goodbye!\n');
                rl.close();
                process.exit(0);
            } else if (trimmed === 'help') {
                showHelp();
                prompt();
            } else {
                await processInput(input);
                prompt();
            }
        })
    }

    prompt();
}

async function main() {
    console.log('[Client] Starting MCP Client...');

    // Create Client
    client = new Client(
        {
            name: 'notes-client',
            version: '1.0.0'
        },
        {
            capabilities: {}
        }
    );

    //create transpport to server connection
    const transport = new StdioClientTransport({
        command: 'node',
        args: ['server.js']
    });

    // connect to server
    client.connect(transport);
    console.log('[Client] Connected to server');

    const tools = await client.listTools();
    console.log('[Client] Available tools:', tools.tools.map(t => t.name));

    // await startChat()

}

main().catch((error) => {
    console.error('[Client] Fatal error:', error);
    process.exit(1);
});