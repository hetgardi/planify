// Repository layer — only responsibility is talking to the database.
// No business logic here. Just raw queries.

import connectionPool from "../../../database/mysql/client";
import { ResultSetHeader, RowDataPacket, PoolConnection } from "mysql2/promise";
import {
  ActivityLog,
  CreateWorkspaceData,
  PermissionData,
  UpdateWorkspaceData,
  Workspace,
  WorkspaceInvitation,
  WorkspaceMember,
} from "../dto/workspace.dto";
import {
  BadRequestException,
  NotFoundException,
} from "../../../common/helpers/response/http-exception";

export default class WorkspaceRepository {
  private pool: typeof connectionPool;

  constructor() {
    this.pool = connectionPool;
  }

  // ------------------------------------------------------------------
  // Get a raw connection from the pool so the service can run
  // multiple queries inside a single transaction.
  // The service is responsible for calling connection.release() after.
  // ------------------------------------------------------------------
  async getConnection(): Promise<PoolConnection> {
    return await this.pool.getConnection();
  }

  // ------------------------------------------------------------------
  // Insert a new workspace row.
  // Accepts an optional connection — if passed, runs inside that
  // transaction. If not passed, runs as a standalone query.
  // ------------------------------------------------------------------
  async create(
    data: Omit<CreateWorkspaceData, "user_id"> & {
      user_id: number;
    },
    connection?: PoolConnection,
  ): Promise<Workspace> {
    const query = `
      INSERT INTO workspaces (user_id ,name, slug, plan_id , description , deleted_at)
      VALUES (? , ?, ?, ? , ? , ?) 
    `;
    const values = [
      data.user_id,
      data.name,
      data.slug,
      data.plan_id,
      data.description,
      null, // deleted_at is null for new workspaces
    ];

    const runner = connection ?? this.pool;
    const [result] = await runner.query<ResultSetHeader>(query, values);

    // After insert, fetch and return the full row so the caller
    // always gets back a proper Workspace object, not just an insert ID.
    const workspace = await this.findById(result.insertId, connection);
    return workspace!;
  }

  // ------------------------------------------------------------------
  // Insert caller as ADMIN member of the workspace.
  // Always runs inside the same transaction as create().
  // ------------------------------------------------------------------
  async addMember(
    data: { workspace_id: number; user_id: number; role_id: number },
    connection?: PoolConnection,
  ): Promise<void> {
    const query = `
      INSERT INTO workspace_members (workspace_id, user_id, role_id)
      VALUES (?, ?, ?)
    `;
    const values = [data.workspace_id, data.user_id, data.role_id];

    const runner = connection ?? this.pool;
    await runner.query<ResultSetHeader>(query, values);
  }

  // ------------------------------------------------------------------
  // Check if a slug is already taken (global uniqueness).
  // ------------------------------------------------------------------
  async findBySlug(slug: string): Promise<Workspace | null> {
    const query = `
      SELECT id, name, slug 
    FROM workspaces 
    WHERE slug = ? AND deleted_at IS NULL 
    LIMIT 1
    `;
    const [rows] = await this.pool.query<RowDataPacket[]>(query, [slug]);
    console.log(rows);

    return rows[0] as Workspace | null;
  }

  // ------------------------------------------------------------------
  // Fetch a single workspace by its primary key.
  // ------------------------------------------------------------------
  async findById(
    id: number,
    connection?: PoolConnection,
  ): Promise<Workspace | undefined> {
    const query = `
      SELECT * FROM workspaces
      WHERE id = ? AND deleted_at IS NULL
    `;
    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, [id]);
    return rows[0] as Workspace | undefined;
  }

  //--------------------------------------------
  // find workspaces by user id gives user role member count
  //--------------------------------------------
  async findWorkspaceByUserId(
    userId: number,
    connection?: PoolConnection,
  ): Promise<Workspace[] | []> {
    const query = `
      select 
        w.id, 
        w.user_id,
        w.name, 
        w.slug, 
        w.plan_id, 
        w.description, 
        wm.role_id as user_role_id, 
        COUNT(DISTINCT all_members.user_id) AS member_count
      from workspaces w
      join workspace_members wm on w.id = wm.workspace_id
      join workspace_members all_members on w.id = all_members.workspace_id
      where wm.user_id = ? and w.deleted_at is null
      group by w.id, wm.role_id 
    `;
    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, [userId]);
    for (const row of rows) {
      row.role_name = await this.getRoleName(row.user_role_id);
      const roles = await this.getDefaultRoles(row.id as number);
      row.plan_name = await this.getPlanName(row.plan_id as number);
      row.roles = roles;
    }

    //log
    await this.insertActivityLog(
      {
        actor_id: userId,
        event_type: "Workspaces Fetched Successfully",
        old_value_json: JSON.stringify({}), // Convert to string
        new_value_json: JSON.stringify({ rows }), // Convert to string
      },
      connection,
    );

    return rows as Workspace[];
  }

  //------------------------------------------
  // get role name from role id
  //------------------------------------------
  async getRoleName(roleId: number): Promise<string> {
    const query = `
      SELECT name FROM workspace_roles
      WHERE id = ? 
    `;
    const [rows] = await this.pool.query<RowDataPacket[]>(query, [roleId]);
    return rows[0].name as string;
  }

  // ----------------------------------------------
  // get default role name and id with workspace id
  // ----------------------------------------------
  async getDefaultRoles(
    workspaceId: number,
  ): Promise<{ id: number; name: string }[]> {
    const query = `
      SELECT  id , name FROM workspace_roles
      WHERE workspace_id = ?;
    `;
    const [rows] = await this.pool.query<RowDataPacket[]>(query, [workspaceId]);
    return rows as [];
  }

  //-----------------------------------------------
  // get plan name from plan id
  //--------------------------------------------
  async getPlanName(planId: number): Promise<string> {
    const query = `
      SELECT name FROM workspace_plans
      WHERE id = ? 
    `;
    const [rows] = await this.pool.query<RowDataPacket[]>(query, [planId]);
    return rows[0].name as string;
  }

  //--------------------------------------------
  // get all workspaces (soft deleted)
  //--------------------------------------------
  async findAll(): Promise<Workspace[]> {
    const query = `
      SELECT * FROM workspaces
      WHERE deleted_at IS NULL
    `;
    const [rows] = await this.pool.query<RowDataPacket[]>(query);
    return rows as Workspace[];
  }

  //-------------------------------------------
  // update workspace (soft deleted)
  //-------------------------------------------
  async update(
    id: number,
    data: UpdateWorkspaceData,
  ): Promise<Workspace | null> {
    const fields: string[] = [];
    const values: unknown[] = [];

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
      throw new BadRequestException("No fields to update");
    }

    if (data.deleted_at !== undefined) {
      fields.push("deleted_at = ?");
      values.push(data.deleted_at);
    }

    const query = `
      UPDATE workspaces
      SET ${fields.join(", ")},
      updated_at = NOW()
      WHERE id = ? AND deleted_at IS NULL
    `;
    const [result] = await this.pool.query<ResultSetHeader>(query, [
      ...values,
      id,
    ]);
    if (result.affectedRows === 0) {
      throw new NotFoundException(`Workspace not found with id ${id}`);
    }
    const workspace = await this.findById(id);
    return workspace!;
  }

  //-------------------------------------------
  // find workspace member by user id
  //-------------------------------------------
  async findWorkspaceMember(
    workspaceId: number,
    userId: number,
    connection?: PoolConnection,
  ): Promise<WorkspaceMember | null> {
    let query = `
      SELECT * FROM workspace_members
      WHERE workspace_id = ? AND deleted_at IS NULL AND user_id = ?
    `;
    const params: (number | string)[] = [workspaceId, userId];

    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, params);
    return rows[0] as WorkspaceMember | null;
  }

  async findWorkspaceMemberRoleName(
    workspaceId: number,
    userId: number,
    connection?: PoolConnection,
  ): Promise<string | null> {
    const query = `
      SELECT wr.name
      FROM workspace_members wm
      JOIN workspace_roles wr ON wr.id = wm.role_id
      WHERE wm.workspace_id = ? AND wm.user_id = ? AND wm.deleted_at IS NULL
      LIMIT 1
    `;
    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, [
      workspaceId,
      userId,
    ]);
    return rows[0]?.name ?? null;
  }

  async findWorkspaceRoleById(
    workspaceId: number,
    roleId: number,
    connection?: PoolConnection,
  ): Promise<{ id: number; name: string; workspace_id: number } | null> {
    const query = `
      SELECT wr.id , wr.name , wr.workspace_id FROM workspace_roles wr
      WHERE wr.id = ? AND wr.workspace_id = ? AND wr.deleted_at IS NULL
      LIMIT 1
    `;
    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, [
      roleId,
      workspaceId,
    ]);
    return (
      (rows[0] as
        | { id: number; name: string; workspace_id: number }
        | undefined) ?? null
    );
  }

  //--------------------------------
  // find workspace member with email
  //-------------------------------
  async findWorkspaceMemberByEmail(
    workspaceId: number,
    email: string,
    connection?: PoolConnection,
  ): Promise<WorkspaceMember | null> {
    let query = `
      SELECT wm.* FROM workspace_members wm
      JOIN users u ON u.id = wm.user_id
      WHERE wm.workspace_id = ? AND wm.deleted_at IS NULL AND u.email = ?
    `;
    const params: (number | string)[] = [workspaceId, email];

    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, params);
    return rows[0] as WorkspaceMember | null;
  }

  //--------------------------------
  // invite workspace member
  //---------------------------
  async inviteToWorkspace(
    workspaceId: number,
    email: string,
    role_id: number,
    invited_by: number,
    connection?: PoolConnection,
  ): Promise<WorkspaceInvitation> {
    const query = `
      INSERT INTO workspace_invitations (workspace_id , email  , invited_by , role_id)
      VALUES (?, ? , ?, ?)
      ON DUPLICATE KEY UPDATE 
      status_id = 1
    `;
    const values = [workspaceId, email, invited_by, role_id];
    const runner = connection ?? this.pool;
    await runner.query<ResultSetHeader>(query, values);

    const invitation = await this.findInvitationByWorkspaceId(
      workspaceId,
      email,
    );
    return invitation!;
  }

  //-------------------------------
  // find invitation by workspace id
  //--------------------------
  async findInvitationByWorkspaceId(
    workspace_id: number,
    email: string,
    connection?: PoolConnection,
  ): Promise<WorkspaceInvitation | null> {
    const query = `
      SELECT * FROM workspace_invitations
      WHERE workspace_id = ? AND email = ? AND deleted_at IS NULL
    `;
    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, [
      workspace_id,
      email,
    ]);
    return rows[0] as WorkspaceInvitation | null;
  }

  //------------------------------------------------------------------------------
  // get pending invitations of logged in user also get workspace name and member count
  //-----------------------------------------------------------------------------
  async getPendingInvitations(
    userId: number,
    connection?: PoolConnection,
  ): Promise<WorkspaceInvitation[] | []> {
    const query = `
    SELECT 
    wi.id,
    wi.workspace_id,
    wi.invited_by,
    wi.status_id,
    wi.role_id,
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
    AND wi.status_id = ?
    AND wi.deleted_at IS NULL
GROUP BY 
    wi.id, wi.workspace_id, wi.invited_by, wi.status_id, wi.role_id, wi.created_at, wi.updated_at, w.name
    `;

    const query_project = `
    SELECT 
    pi.id,
    pi.project_id,
    pi.invited_by,
    pi.status_id,
    pi.role_id,
    pi.created_at,
    pi.updated_at,
    p.name as project_name,
    COUNT(pm.user_id) as member_count
FROM 
    project_invitations pi
JOIN 
    projects p ON pi.project_id = p.id
LEFT JOIN 
    project_members pm ON pi.project_id = pm.project_id
WHERE 
    pi.user_id = ?
    AND pi.invited_by != ?
    AND pi.status_id = ?
    AND pi.deleted_at IS NULL
GROUP BY 
    pi.id, pi.project_id, pi.invited_by, pi.status_id, pi.role_id, pi.created_at, pi.updated_at, p.name
    `;

    const statusId = await this.findStatusIdByStatusName("PENDING");
    console.log("status id : ", statusId);
    if (!statusId) {
      throw new NotFoundException("Status not found");
    }
    const params: (number | string)[] = [userId, userId, statusId];

    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, params);

    const params_project: (number | string)[] = [userId, userId, statusId];
    const [rows_project] = await runner.query<RowDataPacket[]>(
      query_project,
      params_project,
    );

    for (const row of rows) {
      row.status = await this.getInvitationStatusName(row.status_id as number);
      row.role = await this.getInvitationRoleName(row.role_id as number);
      row.invited_by_name = await this.getUserById(row.invited_by as number);
    }
    for (const row of rows_project) {
      row.status = await this.getInvitationStatusName(row.status_id as number);
      row.role = await this.getInvitationRoleName(row.role_id as number);
      row.invited_by_name = await this.getUserById(row.invited_by as number);
    }
    return [...rows, ...rows_project] as WorkspaceInvitation[] | [];
  }

  //--------------------------
  // get user by id
  //----------------------------
  async getUserById(id: number): Promise<string> {
    const query = `
      SELECT CONCAT(first_name, ' ', last_name) as name FROM users
      WHERE id = ?
    `;
    const [rows] = await this.pool.query<RowDataPacket[]>(query, [id]);
    return rows[0].name as string;
  }

  //----------------------------
  // invitation status name from id
  //-----------------------------
  async getInvitationStatusName(id: number): Promise<string> {
    const query = `
      SELECT name FROM invitation_statuses
      WHERE id = ?
    `;
    const [rows] = await this.pool.query<RowDataPacket[]>(query, [id]);
    return rows[0].name as string;
  }

  //-----------------------------
  // invitation role name from id
  //-----------------------------
  async getInvitationRoleName(id: number): Promise<string> {
    const query = `
      SELECT name FROM workspace_roles
      WHERE id = ?
    `;
    const [rows] = await this.pool.query<RowDataPacket[]>(query, [id]);
    return rows[0].name as string;
  }

  //-----------------------------
  // get inviatation by invitation id
  //-------------------------------
  async getInvitationById(
    invitationId: number,
    connection?: PoolConnection,
  ): Promise<WorkspaceInvitation | null> {
    const query = `
      SELECT * FROM workspace_invitations
      WHERE id = ? AND deleted_at IS NULL
    `;
    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, [invitationId]);
    return rows[0] as WorkspaceInvitation | null;
  }

  //----------------------------
  // find status id by status name
  //---------------------------
  async findStatusIdByStatusName(
    statusName: string,
    connection?: PoolConnection,
  ): Promise<number> {
    const query = `
      SELECT id FROM invitation_statuses
      WHERE name = ?
    `;
    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, [statusName]);
    return rows[0].id as number;
  }

  //-------------------------------
  // accept invitation
  //-------------------------------
  async acceptInvitation(
    invitationId: number,
    status_id: number,
    connection?: PoolConnection,
  ): Promise<WorkspaceInvitation> {
    const query = `
      UPDATE workspace_invitations
      SET status_id = ?,
          updated_at = NOW()
      WHERE id = ? AND status_id = 1 AND deleted_at IS NULL
    `;
    const values = [status_id, invitationId];
    const runner = connection ?? this.pool;

    const [result] = await runner.query<ResultSetHeader>(query, values);

    if (result.affectedRows === 0) {
      throw new Error("Invitation not found or already processed");
    }

    const invitation = await this.getInvitationById(invitationId, connection);
    if (!invitation) {
      throw new Error("Failed to retrieve updated invitation");
    }

    return invitation;
  }

  //----------------------------
  // reject invitation
  //----------------------------
  async rejectInvitation(
    invitationId: number,
    status_id: number,
    connection?: PoolConnection,
  ): Promise<WorkspaceInvitation> {
    const query = `
      UPDATE workspace_invitations
      SET status_id = ?,
          updated_at = NOW()
      WHERE id = ? AND status_id = 1 AND deleted_at IS NULL
    `;
    const values = [status_id, invitationId];
    const runner = connection ?? this.pool;

    const [result] = await runner.query<ResultSetHeader>(query, values);

    if (result.affectedRows === 0) {
      throw new Error("Invitation not found or already processed");
    }

    const invitation = await this.getInvitationById(invitationId, connection);

    if (!invitation) {
      throw new Error("Failed to retrieve updated invitation");
    }

    return invitation;
  }

  //------------------------------------------
  // findUserByEmail
  //------------------------------------
  async findUserByEmail(
    email: string,
    connection?: PoolConnection,
  ): Promise<any | null> {
    const query = `
      SELECT * FROM users
      WHERE email = ? AND deleted_at IS NULL
    `;
    const params: (number | string)[] = [email];

    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, params);
    return rows[0] as any | null;
  }

  //-------------------------------------------------------
  // get all workspace inviations
  //-------------------------------------------------------
  async getWorkspaceInvitations(
    workspaceId: number,
    connection?: PoolConnection,
  ): Promise<WorkspaceInvitation[] | []> {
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
    const params: (number | string)[] = [workspaceId];

    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, params);
    for (const row of rows) {
      row.status = await this.getInvitationStatusName(row.status_id as number);
      row.role = await this.getInvitationRoleName(row.role_id as number);
    }
    return rows as WorkspaceInvitation[] | [];
  }

  //------------------------------------------------------
  // check if user alredy has pending req
  //--------------------------------------------------
  async findWorkspaceRequest(
    workspaceId: number,
    email: string,
    role_id: number,
    connection?: PoolConnection,
  ): Promise<WorkspaceInvitation[] | []> {
    const query = `
      SELECT * FROM workspace_invitations
      WHERE workspace_id = ? AND email = ? AND status_id = 1 AND deleted_at IS NULL
    `;
    const params: (number | string)[] = [workspaceId, email];

    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, params);
    return rows as WorkspaceInvitation[] | [];
  }

  //-------------------------------------------------------
  // get workspace permissions
  //-------------------------------------------------------
  async getWorkspacePermissions(
    workspaceId: number,
    connection?: PoolConnection,
  ): Promise<{ permission: string }[] | []> {
    const query = `
      SELECT DISTINCT p.name as permission
      FROM permissions p
      JOIN workspace_role_permissions wrp ON wrp.permission_id = p.id
      JOIN workspace_roles wr ON wr.id = wrp.workspace_role_id
      WHERE wr.workspace_id = ?
    `;
    const params: (number | string)[] = [workspaceId];

    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, params);
    return rows as { permission: string }[] | [];
  }

  // //----------------------------------
  // // get scope_id from name
  // //---------------------------------
  // async getScopeIdByName(
  //   name: string,
  //   connection?: PoolConnection,
  // ): Promise<number | null> {
  //   const query = `SELECT id FROM permission_scopes WHERE name = ?`;
  //   const runner = connection ?? this.pool;
  //   const [rows] = await runner.query<RowDataPacket[]>(query, [name]);
  //   return rows[0]?.id as number | null;
  // }

  // //-----------------------------------
  // // insert role
  // //-----------------------------------
  // async insertRole(
  //   role: {
  //     workspaceId: number;
  //     name: string;
  //     scopeId: number;
  //   },
  //   connection?: PoolConnection,
  // ): Promise<number> {
  //   const query = `INSERT INTO roles (workspace_id, name, scope_id, is_default) VALUES (?, ?, ?, 1)`;
  //   const values = [role.workspaceId, role.name, role.scopeId];
  //   const runner = connection ?? this.pool;
  //   const [result] = await runner.query<ResultSetHeader>(query, values);
  //   return result.insertId;
  // }

  // //-------------------------------------
  // // get permission base on key
  // //---------------------------------

  // async getPermissionsWithKeys(
  //   connection: PoolConnection,
  // ): Promise<{ id: number; key: string }[]> {
  //   const query = `SELECT id, name AS \`key\` FROM permissions`;
  //   const runner = connection ?? this.pool;
  //   const [rows] = await runner.query<RowDataPacket[]>(query);
  //   return rows as { id: number; key: string }[];
  // }

  // //-----------------------------------------
  // // insert role_permissions
  // //------------------------------------
  // async insertRolePermissions(
  //   values: [number, number][],
  //   connection: PoolConnection,
  // ): Promise<void> {
  //   const query = `INSERT INTO role_permissions (role_id, permission_id) VALUES ?`;
  //   const runner = connection ?? this.pool;
  //   await runner.query(query, [values]);
  // }

  //-----------------------------------
  // entry log in activity log table
  //------------------------------------
  async insertActivityLog(activity: ActivityLog, connection?: PoolConnection) {
    const query = `
      INSERT INTO activity_logs 
      (task_id, actor_id, event_type, old_value_json, new_value_json)
      VALUES (?, ?, ?, ?, ?)
      `;
    const values = [
      activity.task_id,
      activity.actor_id,
      activity.event_type,
      activity.old_value_json,
      activity.new_value_json,
    ];
    const runner = connection ?? this.pool;
    const [result] = await runner.query<ResultSetHeader>(query, values);
    return result.insertId;
  }

  //--------------------------------------------------------
  // get role and all permissions with workspace id
  //--------------------------------------------------------

  async getAllWorkspaceRolePermissions(id: number) {
    const query = `
      SELECT wr.*
      FROM workspace_roles wr
      WHERE wr.workspace_id = ?
      ORDER BY wr.name;
    `;
    const runner = this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, [id]);
    return rows as {
      id: number;
      workspace_id: number;
      name: string;
    }[];
  }

  // -----------------------------
  // get role by name in workspace
  // -----------------------------
  async getWorkspaceRoleByName(workspace_id: number, name: string) {
    const query = `
      SELECT * FROM workspace_roles
      WHERE workspace_id = ? AND name = ?
    `;
    const runner = this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, [
      workspace_id,
      name,
    ]);
    return rows[0] as {
      id: number;
      workspace_id: number;
      name: string;
    } | null;
  }

  // -------------------------------------------
  // create role and permission in workspace
  // ---------------------------------------------
  async createRolePermissionsWorkspace(
    data: {
      workspace_id: number;
      name: string;
      is_system?: boolean;
      permission: string[];
      userId: number;
    },
    connection?: PoolConnection,
  ) {
    const query_role = `
    INSERT INTO workspace_roles 
    (workspace_id, name) 
    VALUES (?, ?)
  `;

    const query_perm_id = `
    SELECT id FROM permissions WHERE name IN (?)
  `;

    const query_role_perm = `
    INSERT INTO workspace_role_permissions 
    (workspace_role_id, permission_id) 
    VALUES ?
  `;

    // Use the passed connection, or get a dedicated one from the pool for the transaction
    const runner = connection ?? (await this.pool.getConnection());

    try {
      await runner.beginTransaction();

      // 1. Insert Workspace Role (Fixed: matching lengths of columns and values)
      const roleValues = [data.workspace_id, data.name];

      const [roleResult] = await runner.query<ResultSetHeader>(
        query_role,
        roleValues,
      );
      const newRoleId = roleResult.insertId;
      // console.log("new role created id : ", newRoleId);

      // 2. Fetch Permission IDs (Fixed: Wrapped in outer array for IN (?) syntax)
      const [permRows] = await runner.query<RowDataPacket[]>(query_perm_id, [
        data.permission,
      ]);

      // console.log("permission rows : ", permRows);

      // If no matching permissions were found, rollback and bail out early
      if (permRows.length === 0) {
        throw new Error(
          "No valid permissions found matching the provided names.",
        );
      }

      // 3. Prepare bulk insert rows for the pivot table
      // Yields: [[role_id, perm_id_1], [role_id, perm_id_2], ...]
      const rolePermValues = permRows.map((row: RowDataPacket) => [
        newRoleId,
        row.id,
      ]);
      // console.log("role perm values : ", rolePermValues);
      await runner.query<ResultSetHeader>(query_role_perm, [rolePermValues]);

      await runner.commit();

      return { id: newRoleId, role: data.name };
    } catch (error) {
      await runner.rollback();
      throw error;
    } finally {
      if (!connection) {
        (runner as PoolConnection).release();
      }
    }
  }

  //----------------------------
  // insert permission default
  //--------------------------
  async insertDefaultPermission(
    permission: string[],
    connection?: PoolConnection,
  ) {
    const query = `
      INSERT INTO permissions 
      (name) 
      VALUES ?
    `;
    const values = permission.map((perm) => [perm]);
    console.log(values);
    const runner = connection ?? this.pool;
    const [result] = await runner.query<ResultSetHeader>(query, [values]);
    return result.insertId;
  }

  //---------------------------------
  // check permission exists
  //----------------------------
  async checkPermissions(permission: string[], connection?: PoolConnection) {
    const query = `
      SELECT * FROM permissions WHERE name IN (?)
    `;
    const values = [permission];
    console.log(values);
    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, values);
    return rows;
  }

  //---------------------------------------
  //get user role and permissions
  //----------------------------------------
  async getUserWorkspaceRolePermissions(
    userId: number,
    workspaceId: number,
    connection?: PoolConnection,
  ) {
    const query = `
      SELECT wr.*, wrp.permission_id , p.name as permission_name
      FROM workspace_roles wr
      JOIN workspace_members wm ON wm.role_id = wr.id
      LEFT JOIN workspace_role_permissions wrp ON wr.id = wrp.workspace_role_id
      LEFT JOIN permissions p ON wrp.permission_id = p.id
      WHERE wr.workspace_id = ? AND wm.user_id = ?
    `;
    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(query, [
      workspaceId,
      userId,
    ]);
    return rows;
  }

  //--------------------------------------
  // get project templates
  //-----------------------------------------
  async getProjectTemplateList(): Promise<
    {
      id: number;
      name: string;
      description: string;
    }[]
  > {
    const query = `
      SELECT id, name , description
      FROM project_template_types
    `;
    const [rows] = await this.pool.query<RowDataPacket[]>(query);
    return rows as {
      id: number;
      name: string;
      description: string;
    }[];
  }

  //---------------------------------
  // get all workspace members (with pagination)
  //---------------------------------
  async getWorkspaceMembers(workspaceId: number, page: number, limit: number) {
    // 1. Calculate the database offset
    const offset = (page - 1) * limit;

    // 2. Add LIMIT and OFFSET to your existing query strings
    const membersQuery = `
    SELECT 
      wm.id AS member_id,
      CONCAT(u.first_name, ' ', u.last_name) AS user_name,
      u.id AS user_id,
      u.email AS user_email,
      wr.name AS role_name,
      wr.id AS role_id
    FROM workspace_members wm
    JOIN users u ON wm.user_id = u.id
    JOIN workspace_roles wr ON wm.role_id = wr.id
    WHERE wm.workspace_id = ?
    LIMIT ? OFFSET ?
  `;

    // 3. Simple query to get the total number of members in this workspace
    const countQuery = `
    SELECT COUNT(*) AS total 
    FROM workspace_members 
    WHERE workspace_id = ?
  `;

    const runner = this.pool;

    // 4. Run both queries asynchronously
    const [memberRows] = await runner.query<RowDataPacket[]>(membersQuery, [
      workspaceId,
      limit,
      offset,
    ]);

    const [countRows] = await runner.query<RowDataPacket[]>(countQuery, [
      workspaceId,
    ]);

    // 5. Extract total count and figure out if more rows remain
    const totalMembers = countRows[0]?.total || 0;
    const hasMore = offset + memberRows.length < totalMembers;

    // 6. Return the layout your frontend React hook expects
    return {
      members: memberRows,
      hasMore: hasMore,
    };
  }
}
