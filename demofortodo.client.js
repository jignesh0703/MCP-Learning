const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');
const readline = require('readline');

// Create readline interface
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

let client;

// Parse natural language commands
function parseCommand(input) {
    const lower = input.toLowerCase().trim();
    
    // Add task patterns
    if (lower.match(/^(add|create|new)\s+(.+)/)) {
        const match = lower.match(/^(add|create|new)\s+(.+)/);
        return {
            tool: 'add_task',
            args: { task: input.trim().substring(match[1].length).trim() }
        };
    }
    
    // Get all tasks patterns
    if (lower.match(/^(get|fetch|show|list|display|view)\s+(all|my)?\s*(tasks?|everything)?$/)) {
        return {
            tool: 'get_all_tasks',
            args: {}
        };
    }
    
    // Get specific task patterns
    if (lower.match(/^(get|fetch|show|display|view)\s+(task\s+)?(\d+)$/)) {
        const match = lower.match(/^(get|fetch|show|display|view)\s+(task\s+)?(\d+)$/);
        return {
            tool: 'get_task',
            args: { id: parseInt(match[3]) }
        };
    }
    
    // Delete task patterns
    if (lower.match(/^(delete|remove|del)\s+(task\s+)?(\d+)$/)) {
        const match = lower.match(/^(delete|remove|del)\s+(task\s+)?(\d+)$/);
        return {
            tool: 'delete_task',
            args: { id: parseInt(match[3]) }
        };
    }
    
    // Update task patterns
    if (lower.match(/^(update|edit|change)\s+(task\s+)?(\d+)\s+(.+)$/)) {
        const match = input.trim().match(/^(update|edit|change)\s+(task\s+)?(\d+)\s+(.+)$/i);
        return {
            tool: 'update_task',
            args: { id: parseInt(match[3]), task: match[4] }
        };
    }
    
    return null;
}

// Display formatted response
function displayResponse(response) {
    try {
        const data = JSON.parse(response.content[0].text);
        
        if (!data.success) {
            console.log(`\n❌ ${data.message}\n`);
            return;
        }
        
        if (data.task) {
            console.log('\n✅ Success!');
            console.log(`   ID: ${data.task.id}`);
            console.log(`   Task: ${data.task.task}`);
            console.log(`   Created: ${new Date(data.task.createdAt).toLocaleString()}`);
            if (data.message) console.log(`   ${data.message}`);
            console.log('');
        } else if (data.tasks) {
            console.log(`\n📋 All Tasks (${data.count}):`);
            if (data.tasks.length === 0) {
                console.log('   No tasks found.\n');
            } else {
                data.tasks.forEach(task => {
                    console.log(`   [${task.id}] ${task.completed ? '✓' : '○'} ${task.task}`);
                });
                console.log('');
            }
        } else {
            console.log(`\n✅ ${data.message}\n`);
        }
    } catch (error) {
        console.log(`\n${response.content[0].text}\n`);
    }
}

// Process user input
async function processInput(input) {
    if (!input.trim()) return;
    
    const command = parseCommand(input);
    
    if (!command) {
        console.log('\n❌ Could not understand command. Try:');
        console.log('   - add <task description>');
        console.log('   - get all tasks');
        console.log('   - get task <id>');
        console.log('   - delete task <id>');
        console.log('   - update task <id> <new description>');
        console.log('   - help\n');
        return;
    }
    
    try {
        const result = await client.callTool({
            name: command.tool,
            arguments: command.args
        });
        
        displayResponse(result);
    } catch (error) {
        console.error('\n❌ Error:', error.message, '\n');
    }
}

// Show help
function showHelp() {
    console.log('\n📖 Available Commands:\n');
    console.log('  Adding Tasks:');
    console.log('    add <description>      - Add a new task');
    console.log('    create <description>   - Add a new task');
    console.log('    new <description>      - Add a new task\n');
    
    console.log('  Viewing Tasks:');
    console.log('    get all tasks          - Show all tasks');
    console.log('    fetch all tasks        - Show all tasks');
    console.log('    list tasks             - Show all tasks');
    console.log('    get task <id>          - Show specific task\n');
    
    console.log('  Deleting Tasks:');
    console.log('    delete task <id>       - Delete a task');
    console.log('    remove task <id>       - Delete a task\n');
    
    console.log('  Updating Tasks:');
    console.log('    update task <id> <new> - Update a task\n');
    
    console.log('  Other:');
    console.log('    help                   - Show this help');
    console.log('    exit                   - Exit application\n');
    
    console.log('  Examples:');
    console.log('    add Buy groceries');
    console.log('    get all tasks');
    console.log('    delete task 1');
    console.log('    update task 2 Finish homework\n');
}

// Start chat loop
async function startChat() {
    console.log('\n🚀 Task Manager - Natural Language Interface');
    console.log('Type "help" for available commands\n');
    
    const prompt = () => {
        rl.question('You: ', async (input) => {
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
        });
    };
    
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

    // Create transport to server connection
    const transport = new StdioClientTransport({
        command: 'node',
        args: ['server.js']
    });

    // Connect to server
    await client.connect(transport);
    console.log('[Client] Connected to server');

    const tools = await client.listTools();
    console.log('[Client] Available tools:', tools.tools.map(t => t.name));

    // Start interactive chat
    await startChat();
}

main().catch((error) => {
    console.error('[Client] Fatal error:', error);
    process.exit(1);
});