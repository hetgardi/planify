"use strict";
/**
 * common/helpers/response/general-response.ts — Unified API Response Builder
 *
 * ALL API responses should go through this helper to ensure a consistent JSON shape.
 *
 * Canonical response shape:
 * {
 *   "success": boolean,
 *   "message": string,
 *   "data": any,
 *   "meta": { pagination info, etc. }  // optional
 * }
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.generalResponse = generalResponse;
const http_constants_1 = require("../../constants/http.constants");
function generalResponse({ res, data = null, message = 'Success', statusCode = http_constants_1.HttpStatus.OK, meta, }) {
    const responseBody = {
        success: statusCode < 400,
        message,
        data,
    };
    if (meta) {
        responseBody.meta = meta;
    }
    return res.status(statusCode).json(responseBody);
}
