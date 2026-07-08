import connectionPool from "../../../database/mysql/client";
import { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";

import {
  CreateProjectData,
  Project,
  ProjectMember,
  UpdateProjectData,
} from "../dto/project.dto";
import {
  BadRequestException,
  NotFoundException,
} from "../../../common/helpers/response/http-exception";
import { Role } from "../../auth/interfaces/auth.interface";
import { SectionRepository } from "../../sections/repository/sections.repository";

export default class ProjectRepository {
  private pool = connectionPool;

  async getConnection(): Promise<PoolConnection> {
    return await this.pool.getConnection();
  }

  // -----------------------------
  // create project
  // -----------------------------
  async createProject(
    data: CreateProjectData,
    workspace_id: number,
    user_id: number,
    connection: PoolConnection,
  ): Promise<Project> {
    // console.log("in create project repository", data);
    // console.log("in create project repository workspace_id", workspace_id);
    // console.log("in create project repository user_id", user_id);
    const query = `insert into projects (workspace_id,user_id,name,description,template_type_id,visibility_type_id,status_id,start_date,end_date) 
    values (?,?,?,?,?,?,?,?,?);`;

    const values = [
      workspace_id,
      user_id,
      data.name,
      data.description ?? null,
      data.template_type_id ?? 1, // default template type id
      data.visibility_type_id ?? 1, // default visibility type id
      data.status_id ?? 1, // default status id
      data.start_date ?? new Date(), // default start date is now
      data.end_date ?? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // default end date is one week from now
    ];
    const runner = connection;
    console.log("create query", values);
    const [result] = await runner.query<ResultSetHeader>(query, values);

    console.log("created.", result);

    // add creator as owner of the project
    await this.addOwner(
      {
        project_id: result.insertId,
        workspace_id: workspace_id,
        user_id: user_id,
      },
      connection,
    );
    console.log("add owner work");

    //make one setion by default for the project
    const sectionRepo = new SectionRepository(); 
    
    // Call the create method using the new instance
    await sectionRepo.create({
      project_id: result.insertId,
      workspace_id: workspace_id,
      name: "Default Section",
      display_order: 1,
      color: "#FFFFFF"
    }, connection); // <-- Crucial: Don't forget to pass the 'connection' so it runs in the same transaction!

    console.log("add default section work");

    return (await this.findById(result.insertId, connection)) as Project;
  }

  // -----------------------------
  // find project by id
  // -----------------------------
  async findById(id: number, connection?: PoolConnection): Promise<Project> {
    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(
      `select * from projects where id = ? and deleted_at is null`,
      [id],
    );
    // console.log('rows in findbyid is ',rows);
    const row = rows[0] as Project | undefined;
    if (!row) {
      throw new Error(`Project with id ${id} not found`);
    }
    return row;
  }

  async findUserByEmail(
    email: string,
  ): Promise<{ id: number; email: string } | null> {
    const query = `SELECT id, email FROM users WHERE email = ? AND deleted_at IS NULL`;
    const [rows] = await this.pool.query<RowDataPacket[]>(query, [email]);
    if (rows.length === 0) {
      return null;
    }
    return rows[0] as { id: number; email: string };
  }

  async getProjectMembersForSelect(
    projectId: number,
  ): Promise<{ id: number; name: string; email: string; role: Role }[]> {
    const query = `
      SELECT
          u.id,
          CONCAT(u.first_name, ' ', u.last_name) AS name,
          u.email,
          pr.name AS role
      FROM project_members pm
      INNER JOIN users u ON pm.user_id = u.id
      INNER JOIN project_roles pr ON pm.role_id = pr.id
      WHERE pm.project_id = ?
        AND pm.deleted_at IS NULL
    `;

    const [rows] = await this.pool.query<RowDataPacket[]>(query, [projectId]);
    return rows as { id: number; name: string; email: string; role: Role }[];
  } 
  // -----------------------------
  // add project member
  // -----------------------------

  async addOwner(
    data: { project_id: number; workspace_id: number; user_id: number },
    connection: PoolConnection,
  ): Promise<void> {
    const queryOwner = `
      insert into project_roles (project_id,workspace_id,name,is_system) values (?, ?, 'Owner', 1);
    `;
    const queryAdmin = `
      insert into project_roles (project_id,workspace_id,name,is_system) values (?, ?, 'Admin', 1);
    `;
    const queryMember = `
      insert into project_roles (project_id,workspace_id,name,is_system) values (?, ?, 'Member', 1);
    `;
    const queryViewer = `
      insert into project_roles (project_id,workspace_id,name,is_system) values (?, ?, 'Viewer', 1);
    `;
    console.log("in addOwner repository started");
    const runner = connection;
    const [roleResultOwner] = await runner.query<ResultSetHeader>(queryOwner, [
      data.project_id,
      data.workspace_id,
    ]);
    const [roleResultAdmin] = await runner.query<ResultSetHeader>(queryAdmin, [
      data.project_id,
      data.workspace_id,
    ]);
    const [roleResultMember] = await runner.query<ResultSetHeader>(
      queryMember,
      [data.project_id, data.workspace_id],
    );
    const [roleResultViewer] = await runner.query<ResultSetHeader>(
      queryViewer,
      [data.project_id, data.workspace_id],
    );

    console.log("1 query run");

    const addProjectRoleQueryOwner = `insert into project_role_permissions (project_role_id,permission_id) values
    (${roleResultOwner.insertId},28),(${roleResultOwner.insertId},29),(${roleResultOwner.insertId},30),(${roleResultOwner.insertId},31),(${roleResultOwner.insertId},32),(${roleResultOwner.insertId},33),(${roleResultOwner.insertId},34),(${roleResultOwner.insertId},35),(${roleResultOwner.insertId},36),(${roleResultOwner.insertId},37),(${roleResultOwner.insertId},38),(${roleResultOwner.insertId},39),(${roleResultOwner.insertId},40),(${roleResultOwner.insertId},41);`;

    const addProjectRoleQueryAdmin = `insert into project_role_permissions (project_role_id,permission_id) values
    (${roleResultAdmin.insertId},35),(${roleResultAdmin.insertId},36),(${roleResultAdmin.insertId},37),(${roleResultAdmin.insertId},38),(${roleResultAdmin.insertId},39),(${roleResultAdmin.insertId},40),(${roleResultAdmin.insertId},41);`;

    const addProjectRoleQueryMember = `insert into project_role_permissions (project_role_id,permission_id) values
    (${roleResultMember.insertId},36),(${roleResultMember.insertId},38),(${roleResultMember.insertId},40),(${roleResultMember.insertId},41);`;

    const addProjectRoleQueryViewer = `insert into project_role_permissions (project_role_id,permission_id) values
    (${roleResultViewer.insertId},38),(${roleResultViewer.insertId},40),(${roleResultViewer.insertId},41);`;

    await runner.query(addProjectRoleQueryOwner);
    await runner.query(addProjectRoleQueryAdmin);
    await runner.query(addProjectRoleQueryMember);
    await runner.query(addProjectRoleQueryViewer);

    console.log("2 query run");

    const addProjectMemberQuery = `
      insert into project_members (project_id, user_id, role_id) values
      (?, ?, ?);
    `;
    // console.log('project_id', data.project_id, 'userid is ', data.user_id, 'role id', roleResultOwner.insertId);

    await runner.query(addProjectMemberQuery, [
      data.project_id,
      data.user_id,
      roleResultOwner.insertId,
    ]);
  }

  async isUserAlreadyInvited(
    projectId: number,
    userId: number,
  ): Promise<boolean> {
    const query = `
      SELECT id
      FROM project_invitations
      WHERE project_id = ?
        AND user_id = ?
        AND status_id = 1 
        AND deleted_at IS NULL
    `;

    const [rows] = await this.pool.query<RowDataPacket[]>(query, [
      projectId,
      userId,
    ]);

    return rows.length > 0;
  }

  async createProjectInvitation(
    projectId: number,
    invitedById: number,
    user_id: number,
    role_id: number,
  ): Promise<void> {
    const query =
      "insert into project_invitations (project_id,invited_by,user_id,role_id) values (?, ?, ?, ?) ON duplicate KEY UPDATE status_id = 1";

    await this.pool.query(query, [projectId, invitedById, user_id, role_id]);
  }

  async addMemberToProject(
    projectId: number,
    invitedById: number,
    user_id: number,
    role_id: number,
    status_id: number,
    connection?: PoolConnection,
  ): Promise<void> {
    const runner = connection ?? this.pool;

    const varifyMemberQuery = `
      SELECT id
      FROM project_invitations
      WHERE project_id = ?
        AND invited_by = ?
        AND user_id = ?
        AND role_id = ?
        AND status_id = 1
        AND deleted_at IS NULL
    `;

    const [existingInvitations] = await runner.query<RowDataPacket[]>(
      varifyMemberQuery,
      [projectId, invitedById, user_id, role_id],
    );

    if (existingInvitations.length === 0) {
      throw new BadRequestException(
        "No pending invitation found for this user with the specified role",
      );
    }

    const updateInvitationQuery = `
      UPDATE project_invitations
      SET status_id = ?
      WHERE project_id = ?
        AND invited_by = ?
        AND user_id = ?
        AND role_id = ?
        AND status_id = ?
        AND deleted_at IS NULL
    `;

    const query = `
      INSERT INTO project_members (project_id, user_id, role_id)
      VALUES (?, ?, ?)
    `;
    await runner.query(updateInvitationQuery, [
      status_id,
      projectId,
      invitedById,
      user_id,
      role_id,
      1,
    ]);
    await runner.query(query, [projectId, user_id, role_id]);
  }

  // ----------------------------------------
  // creator role from workspace
  // ----------------------------------------
  async getWorkspaceMemberRole(
    workspaceId: number,
    userId: number,
    connection?: PoolConnection,
  ): Promise<number | null> {
    console.log("in getWorkspaceMemberRole repository");
    const runner = connection ?? this.pool;

    const [rows] = await runner.query<RowDataPacket[]>(
      `
      SELECT role_id
      FROM workspace_members
      WHERE workspace_id = ?
      AND user_id = ?
      AND deleted_at IS NULL
      LIMIT 1
      `,
      [workspaceId, userId],
    );
    console.log("rows", rows);
    return rows.length ? rows[0].role_id : null;
  }

  async isUserWorkspaceMember(
    workspaceId: number,
    userId: number,
    connection?: PoolConnection,
  ): Promise<boolean> {
    const runner = connection ?? this.pool;

    const [rows] = await runner.query<RowDataPacket[]>(
      `
      SELECT id
      FROM workspace_members
      WHERE workspace_id = ?
      AND user_id = ?
      AND deleted_at IS NULL
      LIMIT 1
      `,
      [workspaceId, userId],
    );

    return rows.length > 0;
  }

  // -----------------------------
  // check duplicate project name
  // -----------------------------
  async findByName(
    workspaceId: number,
    name: string,
    connection?: PoolConnection,
  ): Promise<Project | null> {
    const runner = connection ?? this.pool;

    const [rows] = await runner.query<RowDataPacket[]>(
      `SELECT * FROM projects WHERE workspace_id = ? AND name = ? AND deleted_at IS NULL`,
      [workspaceId, name],
    );

    return (rows[0] as Project) || null;
  }

  // ----------------------------------------
  // check project membership
  // ----------------------------------------
  async isProjectMember(projectId: number, userId: number): Promise<boolean> {
    const [rows] = await this.pool.query<RowDataPacket[]>(
      `
        SELECT id
        FROM project_members
        WHERE project_id = ?
        AND user_id = ?
        AND deleted_at IS NULL
        LIMIT 1
        `,
      [projectId, userId],
    );
    // console.log('is project member reached',rows);

    return rows.length > 0;
  }

  // ----------------------------------------
  // get projects where user is member
  // ----------------------------------------

  //for Frontend get names instead of ids

  async getMyProjects(workspaceId: number, userId: number): Promise<Project[]> {
    // console.log("in get my project");
    const [rows] = await this.pool.query<RowDataPacket[]>(
      `
            SELECT
                p.*,
                ptt.name AS template_type,
                pvt.name AS visibility_type,
                ps.name AS status

            FROM projects p

            INNER JOIN project_members pm
                ON pm.project_id = p.id

            INNER JOIN project_template_types ptt
                ON ptt.id = p.template_type_id

            INNER JOIN project_visibility_types pvt
                ON pvt.id = p.visibility_type_id

            INNER JOIN project_statuses ps
                ON ps.id = p.status_id

            WHERE pm.user_id = ?
            AND p.workspace_id = ?
            AND pm.deleted_at IS NULL
            AND p.deleted_at IS NULL

            ORDER BY p.created_at DESC
            `,
      [userId, workspaceId],
    );


    const projectRolesQuery = `
      SELECT
          pm.project_id,
          pr.name AS role_name
      FROM project_members pm
      INNER JOIN project_roles pr ON pm.role_id = pr.id
      WHERE pm.user_id = ?
        AND pm.deleted_at IS NULL
    `;
    
    const [roleRows] = await this.pool.query<RowDataPacket[]>(projectRolesQuery, [
      userId,
    ]);

    const roleMap: { [key: number]: string } = {};
    for (const row of roleRows) {
      roleMap[row.project_id] = row.role_name;
    }

    for (const project of rows) {
      project.role = roleMap[project.id] || null;
    }

    // console.log(rows);

    return rows as Project[];
  }
  // ----------------------------------------
  // update project
  // ----------------------------------------
  async updateProject(
    projectId: number,
    data: UpdateProjectData,
  ): Promise<Project> {
    const query = `
        UPDATE projects
        SET
            name = ?,
            description = ?,
            template_type_id = ?,
            visibility_type_id = ?,
            status_id = ?,
            start_date = ?,
            end_date = ?
        WHERE id = ?
          AND deleted_at IS NULL
    `;

    const existingProject = await this.findById(projectId);

    await this.pool.query(query, [
      data.name ?? existingProject!.name,
      data.description ?? existingProject!.description,
      data.template_type_id ?? existingProject!.template_type_id,
      data.visibility_type_id ?? existingProject!.visibility_type_id,
      data.status_id ?? existingProject!.status_id,
      data.start_date ?? existingProject!.start_date,
      data.end_date ?? existingProject!.end_date,
      projectId,
    ]);

    return (await this.findById(projectId))!;
  }

  // ----------------------------------------
  // delete project
  // ----------------------------------------
  async deleteProject(projectId: number): Promise<void> {
    await this.pool.query(
      `
        UPDATE projects
        SET deleted_at = NOW()
        WHERE id = ?
          AND deleted_at IS NULL
        `,
      [projectId],
    );
  }

  //------------------------
  //get available roles
  //------------------------
  async getAvailableRoles(
    projectId: number,
  ): Promise<{ id: number; name: string }[]> {
    const [rows] = await this.pool.query<RowDataPacket[]>(
      `
        SELECT pr.id, pr.name
        FROM project_roles pr
        WHERE pr.project_id = ?
          AND pr.deleted_at IS NULL
        ORDER BY pr.id
        `,
      [projectId],
    );

    return rows as { id: number; name: string; description: string }[];
  }

  //------------------------------------
  // get pending invitation for user
  //------------------------------------
  async getProjectInvitationStatus(
    projectId: number,
    workspaceId: number,
  ): Promise<Project[]> {
    const [rows] = await this.pool.query<RowDataPacket[]>(
      `
    SELECT
        pi.*, 
        u.first_name AS invited_by_first_name, 
        u.last_name AS invited_by_last_name, 
        CONCAT(iu.first_name, ' ', iu.last_name) AS invited_user_name, -- Fetches the full name directly
        pr.name AS role_name, 
        ps.name AS status_name
    FROM project_invitations pi
    JOIN users u ON u.id = pi.invited_by
    LEFT JOIN users iu ON iu.id = pi.user_id -- Added to fetch the invited user's data
    JOIN project_roles pr ON pr.id = pi.role_id
    JOIN invitation_statuses ps ON ps.id = pi.status_id
    WHERE pi.project_id = ?
      AND pi.invited_by IN (
          SELECT wm.user_id
          FROM workspace_members wm
          WHERE wm.workspace_id = ?
            AND wm.deleted_at IS NULL
      )
    ORDER BY pi.created_at DESC;
    `,
      [projectId, workspaceId],
    );

    return rows as Project[];
  }

  //-----------------------------------
  // create role
  //-----------------------------------
  async createProjectRole(
    workspaceId: number,
    projectId: number,
    data: { name: string; permissions: string[] },
    connection?: PoolConnection,
  ): Promise<any> {
    const query_role = `INSERT INTO project_roles (project_id , workspace_id , name , is_system)
    VALUES( ? , ? , ? , ?);`;

    const permison_id_query = `SELECT id FROM permissions WHERE name IN (?)`;

    const query_role_permission = `INSERT INTO project_role_permissions (project_role_id , permission_id)
    VALUES( ? , ? );`;

    const ownConnection = !connection;
    const runner = connection ?? (await this.pool.getConnection());

    try {
      if (ownConnection) await runner.beginTransaction();

      //insert proejct roel in project_role
      const [roleResult] = await runner.query<ResultSetHeader>(query_role, [
        projectId,
        workspaceId,
        data.name,
        false,
      ]);

      const roleId = roleResult.insertId;

      //insert permissions in project_role_permissions
      if (data.permissions.length > 0) {
        const [permissionIds] = await runner.query<RowDataPacket[]>(
          permison_id_query,
          [data.permissions],
        );

        for (const permission of permissionIds) {
          await runner.query<RowDataPacket[]>(query_role_permission, [
            roleId,
            permission.id,
          ]);
        }
      }

      if (ownConnection) await runner.commit();
      return {
        roleId,
      };
    } catch (error) {
      if (ownConnection) await runner.rollback();
      throw error;
    } finally {
      if (ownConnection) runner.release();
    }
  }

  //------------------------------------
  // get all pending project invitations for a user
  //------------------------------------
  async getAllPendingProjectInvitations(userId: number): Promise<any[]> {
    const query = `
      SELECT 
          pi.id,
          pi.project_id,
          p.name AS project_name,
          p.workspace_id,
          w.name AS workspace_name,
          u.email AS invited_by_email,
          pr.name AS role_name,
          ist.name AS status,
          pi.created_at
      FROM project_invitations pi
      INNER JOIN projects p ON p.id = pi.project_id
      INNER JOIN workspaces w ON w.id = p.workspace_id
      INNER JOIN users u ON u.id = pi.invited_by
      INNER JOIN project_roles pr ON pr.id = pi.role_id
      INNER JOIN invitation_statuses ist ON ist.id = pi.status_id
      WHERE pi.user_id = ? 
        AND pi.status_id = 1 
        AND pi.deleted_at IS NULL
      ORDER BY pi.created_at DESC
    `;
    const [rows] = await this.pool.query<RowDataPacket[]>(query, [userId]);
    return rows;
  }

  //------------------------------------
  // get project invitation by id
  //------------------------------------
  async getProjectInvitationById(invitationId: number): Promise<any | null> {
    const query = `SELECT * FROM project_invitations WHERE id = ? AND deleted_at IS NULL`;
    const [rows] = await this.pool.query<RowDataPacket[]>(query, [
      invitationId,
    ]);
    return rows.length ? rows[0] : null;
  }

  //--------------------------------------
  // find findProjectMember by project id and user id
  // -------------------------------------
  async findProjectMember(
    projectId: number,
    userId: number,
  ): Promise<ProjectMember | null> {
    const query = `SELECT * FROM project_members WHERE project_id = ? AND user_id = ? AND deleted_at IS NULL`;
    const [rows] = await this.pool.query<RowDataPacket[]>(query, [
      projectId,
      userId,
    ]);
    return rows.length > 0 ? (rows as ProjectMember[])[0] : null;
  }

  //------------------------------------
  // update project invitation status
  //------------------------------------
  async updateProjectInvitationStatus(
    invitationId: number,
    statusId: number,
    connection?: PoolConnection,
  ): Promise<any> {
    const runner = connection ?? this.pool;
    const query = `UPDATE project_invitations SET status_id = ? WHERE id = ? AND deleted_at IS NULL`;
    await runner.query(query, [statusId, invitationId]);
    const invitation = await this.getProjectInvitationById(invitationId);
    if (!invitation) {
      throw new NotFoundException("Invitation not found");
    }
    return invitation;
  }

  //------------------------------------
  // add member to project
  //------------------------------------
  async addProjectMember(
    projectId: number,
    userId: number,
    roleId: number,
    connection?: PoolConnection,
  ): Promise<any> {
    const runner = connection ?? this.pool;
    const query = `INSERT INTO project_members (project_id, user_id, role_id) VALUES (?, ?, ?)`;
    const [result] = await runner.query<ResultSetHeader>(query, [
      projectId,
      userId,
      roleId,
    ]);
    return result;
  }

  //------------------------------------
  // get all project members
  //------------------------------------
  async getProjectMembers(projectId: number): Promise<any[]> {
    const query = `
    SELECT 
        pm.id,
        pm.project_id,
        pm.user_id,
        u.first_name,
        u.last_name,
        u.email,
        pr.name AS role_name,
        pm.created_at
    FROM project_members pm
    INNER JOIN users u ON u.id = pm.user_id
    INNER JOIN project_roles pr ON pr.id = pm.role_id
    WHERE pm.project_id = ? 
      AND pm.deleted_at IS NULL
    ORDER BY pm.created_at DESC
    `;
    const [rows] = await this.pool.query<RowDataPacket[]>(query, [projectId]);
    console.log(rows);
    return rows;
  }
}
