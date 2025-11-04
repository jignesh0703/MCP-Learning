const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { ListToolsRequestSchema, CallToolRequestSchema } = require('@modelcontextprotocol/sdk/types.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');
const connectDB = require('./connectDB/connectDB.js');
const notesModel = require('./models/notes.model.js');

const server = new Server(
    {
        name: 'todo-lists',
        version: '1.0.0'
    },
    {
        capabilities: {
            tools: {}
        }
    }
)

const tools = {
    add: {
        name: 'add-task',
        description: 'add task in database',
        inputSchema: {
            type: 'object',
            properties: {
                task: {
                    type: 'object',
                    description: 'The title/description of the task'
                }
            },
            required: ['task']
        },
        handler: async (args) => {
            const note = new notesModel({
                title: args.title,
                content: args.content
            });
            await note.save();
            console.error(`[Server] Note saved: ${note.title}`);
            return {
                content: [
                    {
                        type: 'text',
                        text: JSON.stringify({
                            success: true,
                            message: 'Task added successfully',
                            task: newTask
                        })
                    }
                ]
            };
        }
    },
    get_all_tasks: {
        name: 'get_all_tasks',
        description: 'Get all tasks',
        inputSchema: {
            type: 'object',
            properties: {
                type: 'object',
                description: 'get all tasks'
            }
        },
        handler: async () => {
            const notes = await notesModel.find();
            console.error(`[Server] All notes fetch succesfully!`);

            return {
                context: [
                    {
                        type: 'text',
                        text: JSON.stringify({
                            success: true,
                            message: 'Fetch all notes',
                            notes: notes
                        })
                    }
                ]
            }
        }
    },
    
}

server.setRequestHandler(ListToolsRequestSchema, () => {
    return { tools: Object.values(tools).map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) };
})

server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const toolName = request.params.name;
    const tool = tools[toolName];

    if (!tool) throw new Error(`Unknown tool: ${toolName}`);

    return await tool.handler(request.params.arguments);
})

async function main() {
    await connectDB();
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('[Server] MCP Server started with multiple tools');
}

main().catch((error) => {
    console.error('[Server] Fatal error:', error);
    process.exit(1);
});