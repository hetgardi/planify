"use strict";
// Repository layer — only responsibility is talking to the database.
// No business logic here. Just raw queries.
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
const http_exception_1 = require("../../../common/helpers/response/http-exception");
class WorkspaceRepository {
    constructor() {
        this.pool = client_1.default;
    }
    // ------------------------------------------------------------------
    // Get a raw connection from the pool so the service can run
    // multiple queries inside a single transaction.
    // The service is responsible for calling connection.release() after.
    // ------------------------------------------------------------------
    getConnection() {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.pool.getConnection();
        });
    }
    // ------------------------------------------------------------------
    // Insert a new workspace row.
    // Accepts an optional connection — if passed, runs inside that
    // transaction. If not passed, runs as a standalone query.
    // ------------------------------------------------------------------
    create(data, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      INSERT INTO workspaces (user_id ,name, slug, plan_id , description)
      VALUES (? , ?, ?, ? , ?)
    `;
            const values = [
                data.user_id,
                data.name,
                data.slug,
                data.plan_id,
                data.description,
            ];
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [result] = yield runner.query(query, values);
            // After insert, fetch and return the full row so the caller
            // always gets back a proper Workspace object, not just an insert ID.
            const workspace = yield this.findById(result.insertId, connection);
            return workspace;
        });
    }
    // ------------------------------------------------------------------
    // Insert caller as ADMIN member of the workspace.
    // Always runs inside the same transaction as create().
    // ------------------------------------------------------------------
    addMember(data, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      INSERT INTO workspace_members (workspace_id, user_id, role_id)
      VALUES (?, ?, ?)
    `;
            const values = [data.workspace_id, data.user_id, data.role_id];
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            yield runner.query(query, values);
        });
    }
    // ------------------------------------------------------------------
    // Check if a slug is already taken (global uniqueness).
    // ------------------------------------------------------------------
    findBySlug(slug) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      SELECT * FROM workspaces
      WHERE slug = ? AND deleted_at IS NULL
    `;
            const [rows] = yield this.pool.query(query, [slug]);
            return rows[0];
        });
    }
    // ------------------------------------------------------------------
    // Fetch a single workspace by its primary key.
    // ------------------------------------------------------------------
    findById(id, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      SELECT * FROM workspaces
      WHERE id = ? AND deleted_at IS NULL
    `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, [id]);
            return rows[0];
        });
    }
    //--------------------------------------------
    // find workspaces by user id gives user role member count
    //--------------------------------------------
    findWorkspaceByUserId(userId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      select 
        w.id , 
        w.name , 
        w.slug , 
        w.plan_id , 
        w.description , 
        wm.role_id as user_role_id , 
        COUNT(wm.id) as member_count
      from workspaces w
      join workspace_members wm on w.id = wm.workspace_id
      where wm.user_id = ?
      group by w.id
    `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, [userId]);
            for (const row of rows) {
                row.role_name = yield this.getRoleName(row.user_role_id);
            }
            return rows;
        });
    }
    //------------------------------------------
    // get role name from role id
    //------------------------------------------
    getRoleName(roleId) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      SELECT name FROM roles
      WHERE id = ? 
    `;
            const [rows] = yield this.pool.query(query, [roleId]);
            return rows[0].name;
        });
    }
    //--------------------------------------------
    // get all workspaces (soft deleted)
    //--------------------------------------------
    findAll() {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      SELECT * FROM workspaces
      WHERE deleted_at IS NULL
    `;
            const [rows] = yield this.pool.query(query);
            return rows;
        });
    }
    //-------------------------------------------
    // update workspace (soft deleted)
    //-------------------------------------------
    update(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            const fields = [];
            const values = [];
            if (data.name) {
                fields.push("name = ?");
                values.push(data.name);
            }
            if (data.slug) {
                fields.push("slug = ?");
                values.push(data.slug);
            }
            if (data.plan_id) {
                fields.push("plan_id = ?");
                values.push(data.plan_id);
            }
            if (data.description) {
                fields.push("description = ?");
                values.push(data.description);
            }
            if (fields.length === 0) {
                throw new http_exception_1.BadRequestException("No fields to update");
            }
            if (data.deleted_at !== null) {
                fields.push("deleted_at = ?");
                values.push(data.deleted_at);
            }
            const query = `
      UPDATE workspaces
      SET ${fields.join(", ")},
      updated_at = NOW()
      WHERE id = ? AND deleted_at IS NULL
    `;
            const [result] = yield this.pool.query(query, [
                ...values,
                id,
            ]);
            if (result.affectedRows === 0) {
                throw new http_exception_1.NotFoundException(`Workspace not found with id ${id}`);
            }
            const workspace = yield this.findById(id);
            return workspace;
        });
    }
    //-------------------------------------------
    // find workspace member by user id
    //-------------------------------------------
    findWorkspaceMember(workspaceId, userId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            let query = `
      SELECT * FROM workspace_members
      WHERE workspace_id = ? AND deleted_at IS NULL AND user_id = ?
    `;
            const params = [workspaceId, userId];
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, params);
            return rows[0];
        });
    }
    //--------------------------------
    // find workspace member with email
    //-------------------------------
    findWorkspaceMemberByEmail(workspaceId, email, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            let query = `
      SELECT wm.* FROM workspace_members wm
      JOIN users u ON u.id = wm.user_id
      WHERE wm.workspace_id = ? AND wm.deleted_at IS NULL AND u.email = ?
    `;
            const params = [workspaceId, email];
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, params);
            return rows[0];
        });
    }
    //--------------------------------
    // invite workspace member
    //---------------------------
    inviteToWorkspace(workspaceId, email, invited_by, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      INSERT INTO workspace_invitations (workspace_id , email  , invited_by)
      VALUES (?, ? , ?)
    `;
            const values = [workspaceId, email, invited_by];
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            yield runner.query(query, values);
            const invitation = yield this.findInvitationByWorkspaceId(workspaceId);
            return invitation;
        });
    }
    //-------------------------------
    // find invitation by workspace id
    //--------------------------
    findInvitationByWorkspaceId(workspace_id, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      SELECT * FROM workspace_invitations
      WHERE workspace_id = ? AND deleted_at IS NULL
    `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, [workspace_id]);
            return rows[0];
        });
    }
    //------------------------------------------------------------------------------
    // get pending invitations of logged in user also get workspace name and member count
    //-----------------------------------------------------------------------------
    getPendingInvitations(userId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
    SELECT 
    wi.id,
    wi.workspace_id,
    wi.invited_by,
    wi.status,
    wi.created_at,
    wi.updated_at,
    w.name as workspace_name,
    COUNT(wm.user_id) as member_count
FROM 
    workspace_invitations wi
JOIN 
    workspaces w ON wi.workspace_id = w.id
LEFT JOIN 
    workspace_members wm ON wi.workspace_id = wm.workspace_id
WHERE 
    wi.email = (
        SELECT email 
        FROM users 
        WHERE id = ?
    )
    AND wi.invited_by != ?
    AND wi.status = 'PENDING'
    AND wi.deleted_at IS NULL
GROUP BY 
    wi.id, wi.workspace_id, wi.invited_by, wi.status, wi.created_at, wi.updated_at, w.name;
    `;
            const params = [userId, userId];
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, params);
            return rows;
        });
    }
    //-----------------------------
    // get inviatation by invitation id
    //-------------------------------
    getInvitationById(invitationId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      SELECT * FROM workspace_invitations
      WHERE id = ? AND deleted_at IS NULL
    `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, [invitationId]);
            return rows[0];
        });
    }
    //-------------------------------
    // accept invitation
    //-------------------------------
    acceptInvitation(invitationId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      UPDATE workspace_invitations
      SET status = 'ACCEPTED',
          updated_at = NOW()
      WHERE id = ? AND status = 'PENDING' AND deleted_at IS NULL
    `;
            const values = [invitationId];
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [result] = yield runner.query(query, values);
            if (result.affectedRows === 0) {
                throw new Error("Invitation not found or already processed");
            }
            const invitation = yield this.getInvitationById(invitationId, connection);
            if (!invitation) {
                throw new Error("Failed to retrieve updated invitation");
            }
            return invitation;
        });
    }
    //----------------------------
    // reject invitation
    //----------------------------
    rejectInvitation(invitationId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      UPDATE workspace_invitations
      SET status = 'REJECTED',
          updated_at = NOW()
      WHERE id = ? AND status = 'PENDING' AND deleted_at IS NULL
    `;
            const values = [invitationId];
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [result] = yield runner.query(query, values);
            if (result.affectedRows === 0) {
                throw new Error("Invitation not found or already processed");
            }
            const invitation = yield this.getInvitationById(invitationId, connection);
            if (!invitation) {
                throw new Error("Failed to retrieve updated invitation");
            }
            return invitation;
        });
    }
    //------------------------------------------
    // findUserByEmail
    //------------------------------------
    findUserByEmail(email, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      SELECT * FROM users
      WHERE email = ? AND deleted_at IS NULL
    `;
            const params = [email];
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, params);
            return rows[0];
        });
    }
    //-------------------------------------------------------
    // get all workspace inviations
    //-------------------------------------------------------
    getWorkspaceInvitations(workspaceId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      SELECT wi.*, 
             u.email as invited_by_email,
             CONCAT(u.first_name, ' ', u.last_name) AS invited_by_name
      FROM workspace_invitations wi
      JOIN users u ON u.id = wi.invited_by
      WHERE wi.workspace_id = ? 
      AND wi.deleted_at IS NULL
      ORDER BY wi.created_at DESC
    `;
            const params = [workspaceId];
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, params);
            return rows;
        });
    }
    //------------------------------------------------------
    // check if user alredy has pending req
    //--------------------------------------------------
    findWorkspaceRequest(workspaceId, email, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      SELECT * FROM workspace_invitations
      WHERE workspace_id = ? AND email = ? AND status = 'PENDING' AND deleted_at IS NULL
    `;
            const params = [workspaceId, email];
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, params);
            return rows;
        });
    }
    //----------------------------------
    // get scope_id from name
    //---------------------------------
    getScopeIdByName(name, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const query = `SELECT id FROM permission_scopes WHERE name = ?`;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, [name]);
            return (_a = rows[0]) === null || _a === void 0 ? void 0 : _a.id;
        });
    }
    //-----------------------------------
    // insert role
    //-----------------------------------
    insertRole(role, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `INSERT INTO roles (workspace_id, name, scope_id, is_default) VALUES (?, ?, ?, 1)`;
            const values = [role.workspaceId, role.name, role.scopeId];
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [result] = yield runner.query(query, values);
            return result.insertId;
        });
    }
    //-------------------------------------
    // get all permissions
    //---------------------------------
    getAllPermissions(connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `SELECT id FROM permissions`;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query);
            return rows;
        });
    }
    //-----------------------------------------
    // insert role_permissions
    //------------------------------------
    insertRolePermissions(values, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `INSERT INTO role_permissions (role_id, permission_id) VALUES ?`;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            yield runner.query(query, [values]);
        });
    }
    //---------------------------
    // get all permissions with workspace id
    getWorkspacePermissions(userId, workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      SELECT p.name
      FROM workspace_members wm
      JOIN roles r ON wm.role_id = r.id
      JOIN role_permissions rp ON r.id = rp.role_id
      JOIN permissions p ON rp.permission_id = p.id
      WHERE wm.workspace_id = ? AND wm.user_id = ?
    `;
            const [rows] = yield this.pool.query(query, [
                workspaceId,
                userId,
            ]);
            return rows.map((row) => row.name);
        });
    }
    //---------------------------
    // get project permissions
    //---------------------------
    getProjectPermissions(userId, projectId) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      SELECT p.name
      FROM project_members pm
      JOIN roles r ON pm.role_id = r.id
      JOIN role_permissions rp ON r.id = rp.role_id
      JOIN permissions p ON rp.permission_id = p.id
      WHERE pm.project_id = ? AND pm.user_id = ?
    `;
            const [rows] = yield this.pool.query(query, [
                projectId,
                userId,
            ]);
            return rows.map((row) => row.name);
        });
    }
}
exports.default = WorkspaceRepository;
