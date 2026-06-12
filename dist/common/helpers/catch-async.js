"use strict";
/**
 * common/helpers/catch-async.ts — Async Error Wrapper
 *
 * Wraps async controller functions so you don't need try/catch in every handler.
 * Errors are automatically forwarded to Express's error middleware.
 *
 * Usage in controller:
 *   getUsers = catchAsync(async (req, res) => {
 *     const users = await this.userService.findAll();
 *     generalResponse({ req, res, data: users });
 *   });
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.catchAsync = void 0;
const catchAsync = (fn) => {
    return (req, res, next) => {
        fn(req, res, next).catch(next);
    };
};
exports.catchAsync = catchAsync;
