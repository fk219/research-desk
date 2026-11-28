import http from "node:http"
import mongoose from "mongoose"
import { MongoMemoryServer } from "mongodb-memory-server"

process.env.NODE_ENV = "test"
process.env.PORT = process.env.E2E_PORT || "3100"
process.env.JWT_SECRET = process.env.JWT_SECRET || "research-desk-e2e-secret-32-characters"
process.env.CORS_ORIGINS = process.env.CORS_ORIGINS || "http://localhost:5173"
process.env.MONGOMS_STARTUP_TIMEOUT = "180000"
process.env.GROQ_API_KEY = process.env.GROQ_API_KEY || "test-groq-key"
process.env.TAVILY_API_KEY = process.env.TAVILY_API_KEY || "test-tavily-key"
process.env.MISTRAL_API_KEY = process.env.MISTRAL_API_KEY || "test-mistral-key"
process.env.BACKEND_URL = "http://localhost:3100"
process.env.FRONTEND_URL = "http://localhost:5173"

const mongod = await MongoMemoryServer.create()
await mongoose.connect(mongod.getUri("researchdesk_e2e"))

const { app } = await import("../src/app.js")
const server = http.createServer(app)
const port = Number(process.env.PORT)

server.listen(port, () => {
    console.log(`E2E API listening on http://localhost:${port}`)
})

const shutdown = async () => {
    server.close()
    await mongoose.disconnect().catch(() => undefined)
    await mongod.stop().catch(() => undefined)
    process.exit(0)
}

process.on("SIGTERM", () => void shutdown())
process.on("SIGINT", () => void shutdown())
