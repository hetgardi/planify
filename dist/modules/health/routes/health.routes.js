"use strict";
/**
 * modules/health/routes/health.routes.ts — Health Check Route
 *
 * Simple health check endpoint for load balancers, monitoring,
 * and deployment readiness probes.
 *
 * GET /api/v1/health → { status: 'ok', uptime: ..., timestamp: ... }
 *
 * This is a minimal module — no service/repository/validation needed.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.HealthRoutes = void 0;
const express_1 = require("express");
class HealthRoutes {
    constructor() {
        this.path = '/health';
        this.router = (0, express_1.Router)();
        this.initializeRoutes();
    }
    initializeRoutes() {
        this.router.get('/', (_req, res) => {
            res.json({
                status: 'ok',
                uptime: process.uptime(),
                timestamp: new Date().toISOString(),
                environment: process.env.NODE_ENV,
            });
        });
    }
}
exports.HealthRoutes = HealthRoutes;
