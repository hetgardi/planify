"use strict";
/**
 * app.ts — Express App Factory
 *
 * Creates and configures the Express application.
 * Middleware is registered in a specific order — do NOT rearrange without understanding the impact.
 *
 * Middleware order:
 *   1. Security middlewares (helmet, hpp, cors)
 *   2. Body parsers (json, urlencoded)
 *   3. Compression
 *   4. Custom middlewares (request context, query parsing)
 *   5. Static files
 *   6. API routes (with rate limiter)
 *   7. Error handlers (404 + global error handler — MUST be last)
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const express_1 = __importDefault(require("express"));
const routes_1 = require("./routes");
const node_path_1 = __importDefault(require("node:path"));
const passport_1 = __importDefault(require("passport"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const passport_oauth_config_1 = require("./config/passport-oauth.config");
function createApp() {
    const app = (0, express_1.default)();
    // --- Body Parsing ---
    app.use(express_1.default.json({ limit: "1mb" }));
    app.use(express_1.default.urlencoded({ extended: true }));
    app.use((0, cookie_parser_1.default)());
    // --- Default View Engine As ejs ---
    app.set("view engine", "ejs");
    app.set("views", node_path_1.default.join(__dirname, "views"));
    // --- Static Files ---
    app.use(express_1.default.static(__dirname + "/public"));
    // --- Passport Configuration ---
    (0, passport_oauth_config_1.configureGooglePassport)();
    app.use(passport_1.default.initialize());
    // --- API Routes ---
    app.use("/", (0, routes_1.buildApiRouter)());
    // --- Error Handling (MUST be last) ---
    // app.use(notFoundMiddleware);
    // app.use(errorMiddleware);
    return app;
}
