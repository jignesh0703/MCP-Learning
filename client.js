// client.js
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

console.log("🚀 Starting MCP HTTP Client...");

async function main() {
  try {
    // ⚡ Pass URL as a string directly
    const transport = new StreamableHTTPClientTransport("http://localhost:3000");

    const client = new Client({
      name: "http-client",
      version: "1.0.0",
    });

    await client.connect(transport);

    console.log("✅ Connected to MCP Server!");

    const result = await client.callTool("sayHello", { name: "Jignesh" });

    console.log("🧩 Tool Response:", result);
  } catch (err) {
    console.error("❌ Error:", err);
  }
}

main();
