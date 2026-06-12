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
exports.SectionRepository = void 0;
const client_1 = __importDefault(require("../../../database/mysql/client"));
class SectionRepository {
    constructor() {
        this.pool = client_1.default;
    }
    getConnection() {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.pool.getConnection();
        });
    }
    create(sectionData) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
            INSERT INTO sections (project_id,workspace_id,name,display_order,color) 
            VALUES (?, ?, ?, ?, ?)
        `;
            const [result] = yield this.pool.execute(query, [
                sectionData.project_id,
                sectionData.workspace_id,
                sectionData.name,
                sectionData.display_order || 0,
                sectionData.color || '#FFFFFF'
            ]);
            return this.findById(result.insertId);
        });
    }
    findById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const query = `SELECT * FROM sections WHERE id = ? AND deleted_at IS NULL`;
            const [rows] = yield this.pool.execute(query, [id]);
            return (_a = rows[0]) !== null && _a !== void 0 ? _a : null;
        });
    }
    findByProjectId(projectId) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `SELECT * FROM sections WHERE project_id  = ? AND deleted_at IS NULL ORDER BY display_order ASC`;
            const [rows] = yield this.pool.execute(query, [projectId]);
            return rows;
        });
    }
    findOneByName(name) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const query = `SELECT * FROM sections WHERE name = ? AND deleted_at IS NULL`;
            const [rows] = yield this.pool.execute(query, [name]);
            return (_a = rows[0]) !== null && _a !== void 0 ? _a : null;
        });
    }
    update(id, sectionData) {
        return __awaiter(this, void 0, void 0, function* () {
            const name = sectionData.name || (yield this.findById(id)).name;
            const display_order = sectionData.display_order || (yield this.findById(id)).display_order;
            const color = sectionData.color || (yield this.findById(id)).color;
            const query = `UPDATE sections SET name = ?, display_order = ?, color = ? WHERE id = ? AND deleted_at IS NULL`;
            yield this.pool.execute(query, [
                name,
                display_order,
                color,
                id
            ]);
            return this.findById(id);
        });
    }
    delete(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
            UPDATE sections 
            SET deleted_at = NOW() 
            WHERE id = ? AND deleted_at IS NULL
        `;
            yield this.pool.execute(query, [id]);
        });
    }
}
exports.SectionRepository = SectionRepository;
