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

import express, { Application } from "express";
import { buildApiRouter } from "./routes";
import {
  notFoundMiddleware,
  errorMiddleware,
} from "./middlewares/error.middleware";
import path from "node:path";
import passport from "passport";
import cookieParser from "cookie-parser";
import { configureGooglePassport } from "./config/passport-oauth.config";
import { PassportStrategy } from "./config/passport.config";
import cors from "cors";
import { AuthRoutes } from "./modules/auth/routes/auth.routes";
import { WorkspaceRoutes } from "./modules/workspace/routes/workspace.route";
import { ProjectRoutes } from "./modules/project/routes/project.routes";

export function createApp(): Application {
  const app = express();

  // --- React PMS ---
  app.use(
    cors({
      origin: "http://localhost:5173",
      credentials: true,
    })
  );

  const authRoutes = new AuthRoutes();
  const workspaceRoutes = new WorkspaceRoutes();
  const projectRoutes = new ProjectRoutes();
  
  // app.use("/api/auth", authRoutes.router);
  // app.use("/api/workspaces", workspaceRoutes.router);
  // app.use("/api/projects", projectRoutes.router);

  // --- Body Parsing ---
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.use(cookieParser());

  // --- Default View Engine As ejs ---
  app.set("view engine", "ejs");
  app.set("views", path.join(process.cwd(), "src", "views"));

  // --- Static Files ---
  app.use("/public", express.static(path.join(process.cwd(), "src", "public")));

  // --- Passport Configuration ---
  configureGooglePassport();
  app.use(passport.initialize());

  PassportStrategy.initialize();

  // --- API Routes ---
  app.use("/", buildApiRouter());


  // --- Error Handling (MUST be last) ---
  // app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}
