"use strict";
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
const promise_1 = __importDefault(require("mysql2/promise"));
const config_1 = require("../../config");
const connectionPool = promise_1.default.createPool({
    host: config_1.env.DATABASE_HOST,
    user: config_1.env.DATABASE_USER,
    password: config_1.env.DATABASE_PASSWORD,
    database: config_1.env.DATABASE_NAME,
    port: config_1.env.DATABASE_PORT,
    connectionLimit: 10, // Maximum number of connections
    waitForConnections: true,
    queueLimit: 0, // No limit on query queue
    maxIdle: 10, // max idle connections, the default value is the same as `connectionLimit`
    idleTimeout: 60000, // idle connections timeout, in milliseconds, the default value 60000
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
    dateStrings: true
});
//  if some error occures in db connection then close the server
(() => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const connection = yield connectionPool.getConnection();
        console.log("MySQL connected successfully");
        connection.release();
    }
    catch (err) {
        console.error("Failed to connect to MySQL:", err.message);
        process.exit(1);
    }
}))();
exports.default = connectionPool;
