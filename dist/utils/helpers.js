"use strict";
/**
 * utils/helpers.ts — Miscellaneous Utility Functions
 *
 * General-purpose helper functions used across the application.
 * Keep functions small, pure, and well-tested.
 *
 * Examples of what goes here:
 *   - String formatting (slugify, capitalize, truncate)
 *   - Date formatting helpers
 *   - Object manipulation (pick, omit, deepClone)
 *   - Pagination calculators
 *   - ID generators
 *
 * What does NOT go here:
 *   - Business logic (belongs in services)
 *   - Database queries (belongs in repositories)
 *   - Request/response handling (belongs in controllers/middlewares)
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.cookieExtractor = cookieExtractor;
function cookieExtractor(req, name) {
    var token = null;
    if (req && req.cookies) {
        token = req.cookies[name];
    }
    return token;
}
