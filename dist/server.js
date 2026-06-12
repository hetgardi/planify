"use strict";
/**
 * server.ts — Process Bootstrap
 *
 * This is the main entry point of the application.
 * It initializes the database connection, starts the HTTP server,
 * optionally sets up Socket.IO, and registers graceful shutdown handlers.
 *
 * Boot sequence:
 *   1. Load environment variables
 *   2. Connect to the database
 *   3. Create the Express app via createApp()
 *   4. Start the HTTP server
 *   5. (Optional) Initialize Socket.IO
 *   6. Register process signal handlers for graceful shutdown
 */
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = __importDefault(require("http"));
const app_1 = require("./app");
const client_1 = __importDefault(require("./database/mysql/client"));
const socket_manager_1 = require("./common/socket/socket.manager");
const PORT = process.env.PORT || 3000;
function bootstrap() {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Step 1: Connect to database
            yield client_1.default.getConnection();
            // Step 2: Create Express app
            const app = (0, app_1.createApp)();
            // Step 3: Create HTTP server
            const server = http_1.default.createServer(app);
            // Step 4: (Optional) Initialize Socket.IO
            socket_manager_1.SocketManager.initialize(server);
            // Step 5: Start listening
            server.listen(PORT, () => {
                console.log(`Server running on http://localhost:${PORT}`);
                console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
            });
            // Step 6: Graceful shutdown
            setupProcessHandlers(server);
        }
        catch (error) {
            console.error("Failed to start server:", error);
            process.exit(1);
        }
    });
}
function setupProcessHandlers(server) {
    const shutdown = (signal) => {
        console.log(`\n${signal} received. Shutting down gracefully...`);
        server.close(() => {
            console.log("HTTP server closed.");
            // Close database connections here
            process.exit(0);
        });
    };
    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("unhandledRejection", (reason) => {
        console.error("Unhandled Rejection:", reason);
    });
    process.on("uncaughtException", (error) => {
        console.error("Uncaught Exception:", error);
        process.exit(1);
    });
}
bootstrap();
