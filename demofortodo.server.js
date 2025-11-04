const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');

// In-memory task storage
const tasks = [];
let taskIdCounter = 1;

// Create server instance
const server = new Server(
    {
        name: 'task-server',
        version: '1.0.0'
    },
    {
        capabilities: {
            tools: {}
        }
    }
);

// Register tools
server.setRequestHandler('tools/list', async () => {
    return {
        tools: [
            {
                name: 'add_task',
                description: 'Add a new task',
                inputSchema: {
                    type: 'object',
                    properties: {
                        task: {
                            type: 'string',
                            description: 'The task description'
                        }
                    },
                    required: ['task']
                }
            },
            {
                name: 'get_task',
                description: 'Get a specific task by ID',
                inputSchema: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'number',
                            description: 'Task ID'
                        }
                    },
                    required: ['id']
                }
            },
            {
                name: 'get_all_tasks',
                description: 'Get all tasks',
                inputSchema: {
                    type: 'object',
                    properties: {}
                }
            },
            {
                name: 'delete_task',
                description: 'Delete a task by ID',
                inputSchema: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'number',
                            description: 'Task ID to delete'
                        }
                    },
                    required: ['id']
                }
            },
            {
                name: 'update_task',
                description: 'Update a task',
                inputSchema: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'number',
                            description: 'Task ID'
                        },
                        task: {
                            type: 'string',
                            description: 'New task description'
                        }
                    },
                    required: ['id', 'task']
                }
            }
        ]
    };
});

// Handle tool calls
server.setRequestHandler('tools/call', async (request) => {
    const { name, arguments: args } = request.params;

    switch (name) {
        case 'add_task': {
            const newTask = {
                id: taskIdCounter++,
                task: args.task,
                createdAt: new Date().toISOString(),
                completed: false
            };
            tasks.push(newTask);
            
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

        case 'get_task': {
            const task = tasks.find(t => t.id === args.id);
            
            if (!task) {
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify({
                                success: false,
                                message: `Task with ID ${args.id} not found`
                            })
                        }
                    ]
                };
            }

            return {
                content: [
                    {
                        type: 'text',
                        text: JSON.stringify({
                            success: true,
                            task: task
                        })
                    }
                ]
            };
        }

        case 'get_all_tasks': {
            return {
                content: [
                    {
                        type: 'text',
                        text: JSON.stringify({
                            success: true,
                            count: tasks.length,
                            tasks: tasks
                        })
                    }
                ]
            };
        }

        case 'delete_task': {
            const index = tasks.findIndex(t => t.id === args.id);
            
            if (index === -1) {
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify({
                                success: false,
                                message: `Task with ID ${args.id} not found`
                            })
                        }
                    ]
                };
            }

            const deletedTask = tasks.splice(index, 1)[0];
            
            return {
                content: [
                    {
                        type: 'text',
                        text: JSON.stringify({
                            success: true,
                            message: 'Task deleted successfully',
                            task: deletedTask
                        })
                    }
                ]
            };
        }

        case 'update_task': {
            const task = tasks.find(t => t.id === args.id);
            
            if (!task) {
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify({
                                success: false,
                                message: `Task with ID ${args.id} not found`
                            })
                        }
                    ]
                };
            }

            task.task = args.task;
            task.updatedAt = new Date().toISOString();
            
            return {
                content: [
                    {
                        type: 'text',
                        text: JSON.stringify({
                            success: true,
                            message: 'Task updated successfully',
                            task: task
                        })
                    }
                ]
            };
        }

        default:
            throw new Error(`Unknown tool: ${name}`);
    }
});

// Start server
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('[Server] Task Manager Server running');
}

main().catch((error) => {
    console.error('[Server] Fatal error:', error);
    process.exit(1);
});