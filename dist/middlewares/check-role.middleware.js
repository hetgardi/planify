"use strict";
/**
 * middlewares/check-role.middleware.ts — Role-Based Access Control (RBAC)
 *
 * Checks if the authenticated user has the required role(s) to access a route.
 * MUST be used AFTER authMiddleware (it depends on req.authUser being populated).
 *
 * Usage in routes:
 *   this.router.delete(
 *     '/users/:id',
 *     authMiddleware,
 *     checkRole(['admin']),
 *     this.controller.deleteUser
 *   );
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkRole = checkRole;
const http_exception_1 = require("../common/helpers/response/http-exception");
function checkRole(allowedRoles) {
    return (req, _res, next) => {
        var _a;
        const userRole = (_a = req.user) === null || _a === void 0 ? void 0 : _a.role; // Adjust based on your authUser shape
        if (!userRole || !allowedRoles.includes(userRole)) {
            throw new http_exception_1.ForbiddenException('Access denied. Insufficient permissions.');
        }
        next();
    };
}
