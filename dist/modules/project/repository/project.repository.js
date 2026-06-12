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
const client_1 = __importDefault(require("../../../database/mysql/client"));
class ProjectRepository {
    constructor() {
        this.pool = client_1.default;
    }
    getConnection() {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.pool.getConnection();
        });
    }
    // -----------------------------
    // create project
    // -----------------------------
    createProject(data, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e;
            const query = `
         INSERT INTO projects (
        workspace_id,
        user_id,
        name,
        description,
        template_type,
        visibility,
        status,
        start_date,
        end_date
      )
      VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?)
        `;
            const values = [
                data.workspace_id,
                data.user_id,
                data.name,
                (_a = data.description) !== null && _a !== void 0 ? _a : null,
                (_b = data.template_type) !== null && _b !== void 0 ? _b : "KANBAN",
                (_c = data.visibility) !== null && _c !== void 0 ? _c : "PRIVATE",
                (_d = data.start_date) !== null && _d !== void 0 ? _d : null,
                (_e = data.end_date) !== null && _e !== void 0 ? _e : null,
            ];
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [result] = yield runner.query(query, values);
            return (yield this.findById(result.insertId, connection));
        });
    }
    // -----------------------------
    // find project by id
    // -----------------------------
    findById(id, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(`select * from projects where id = ? and deleted_At is null`, [id]);
            return rows[0] || null;
        });
    }
    // -----------------------------
    // add project member
    // ----------------------------- 
    //pass project role here 
    addMember(data, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      INSERT INTO project_members (
        project_id,
        user_id,
        project_role
      )
      VALUES (?, ?, ?)
    `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            yield runner.query(query, [data.project_id, data.user_id, data.project_role]);
        });
    }
    // -----------------------------
    // check duplicate project name
    // -----------------------------
    findByName(workspaceId, name, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(`SELECT * FROM projects WHERE workspace_id = ? AND name = ? AND deleted_at IS NULL`, [workspaceId, name]);
            return rows[0] || null;
        });
    }
}
exports.default = ProjectRepository;
