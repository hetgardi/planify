-- -- =============================================================
-- --  PLNIFY — Collaborative Task & Project Management (SaaS)
-- --  MySQL Schema — Final Version v5
-- --  Changes from v4:
-- --    - All ENUMs replaced with lookup tables (pivot-friendly)
-- --    - refresh_token stored as TEXT (was already TEXT, confirmed)
-- --    - workspace_invitations + project_invitations: deleted_at added
-- --    - tasks: workspace_id already present, confirmed
-- --    - task_assignees: assigned_by column added
-- --    - task_dependencies: converted to lookup table (dependency_types)
-- --    - project template_type, status, visibility: lookup tables
-- --    - All ENUMs removed — dynamic control everywhere
-- --  All PKs: INT UNSIGNED AUTO_INCREMENT (consistent)
-- --  Soft deletes on all core tables
-- -- =============================================================

-- SET FOREIGN_KEY_CHECKS = 0;

-- SET
--     SQL_MODE = 'STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO';

-- -- =============================================================
-- --  SECTION 0 — LOOKUP / PIVOT TABLES  (replaces all ENUMs)
-- --  Seeded once by Plnify. App reads these for dropdowns.
-- --  Add new values anytime without ALTER TABLE.
-- -- =============================================================

-- -- -------------------------------------------------------------
-- -- L1. AUTH_PROVIDERS
-- --     Replaces: users.auth_provider ENUM
-- --     Seed: EMAIL, GOOGLE, MICROSOFT
-- -- -------------------------------------------------------------
-- CREATE TABLE auth_providers (
--     id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
--     name VARCHAR(50) NOT NULL,
--     CONSTRAINT pk_auth_providers PRIMARY KEY (id),
--     CONSTRAINT uq_auth_providers_name UNIQUE (name)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- INSERT INTO
--     auth_providers (name)
-- VALUES ('EMAIL'),
--     ('GOOGLE'),
--     ('MICROSOFT');

-- -- -------------------------------------------------------------
-- -- L2. USER_ROLES  (global platform roles only)
-- --     Replaces: users.role ENUM
-- --     Seed: SUPERADMIN, USER
-- -- -------------------------------------------------------------
-- CREATE TABLE user_roles (
--     id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
--     name VARCHAR(50) NOT NULL,
--     CONSTRAINT pk_user_roles PRIMARY KEY (id),
--     CONSTRAINT uq_user_roles_name UNIQUE (name)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- INSERT INTO user_roles (name) VALUES ('SUPERADMIN'), ('USER');

-- -- -------------------------------------------------------------
-- -- L3. PERMISSION_SCOPES
-- --     Replaces: permissions.scope ENUM & roles.scope ENUM
-- --     Seed: GLOBAL, WORKSPACE, PROJECT
-- -- -------------------------------------------------------------
-- CREATE TABLE permission_scopes (
--     id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
--     name VARCHAR(50) NOT NULL,
--     CONSTRAINT pk_permission_scopes PRIMARY KEY (id),
--     CONSTRAINT uq_permission_scopes_name UNIQUE (name)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- INSERT INTO
--     permission_scopes (name)
-- VALUES ('GLOBAL'),
--     ('WORKSPACE'),
--     ('PROJECT');

-- -- -------------------------------------------------------------
-- -- L4. WORKSPACE_PLANS
-- --     Replaces: workspaces.plan ENUM
-- --     Seed: FREE, PRO, BUSINESS, ENTERPRISE
-- -- -------------------------------------------------------------
-- CREATE TABLE workspace_plans (
--     id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
--     name VARCHAR(50) NOT NULL,
--     CONSTRAINT pk_workspace_plans PRIMARY KEY (id),
--     CONSTRAINT uq_workspace_plans_name UNIQUE (name)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- INSERT INTO
--     workspace_plans (name)
-- VALUES ('FREE'),
--     ('PRO'),
--     ('BUSINESS'),
--     ('ENTERPRISE');

-- -- -------------------------------------------------------------
-- -- L5. INVITATION_STATUSES
-- --     Replaces: workspace_invitations.status & project_invitations.status ENUM
-- --     Seed: PENDING, ACCEPTED, EXPIRED, DECLINED
-- -- -------------------------------------------------------------
-- CREATE TABLE invitation_statuses (
--     id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
--     name VARCHAR(50) NOT NULL,
--     CONSTRAINT pk_invitation_statuses PRIMARY KEY (id),
--     CONSTRAINT uq_invitation_statuses_name UNIQUE (name)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- INSERT INTO
--     invitation_statuses (name)
-- VALUES ('PENDING'),
--     ('ACCEPTED'),
--     ('EXPIRED'),
--     ('DECLINED');

-- -- -------------------------------------------------------------
-- -- L6. PROJECT_TEMPLATE_TYPES
-- --     Replaces: projects.template_type ENUM
-- --     Seed: KANBAN, SCRUM, GANTT, CONTENT_CALENDAR
-- --     Add more anytime — no schema change needed.
-- -- -------------------------------------------------------------
-- CREATE TABLE project_template_types (
--     id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
--     name VARCHAR(80) NOT NULL,
--     description VARCHAR(255) NULL,
--     CONSTRAINT pk_project_template_types PRIMARY KEY (id),
--     CONSTRAINT uq_project_template_types_name UNIQUE (name)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- INSERT INTO
--     project_template_types (name)
-- VALUES ('KANBAN'),
--     ('SCRUM'),
--     ('GANTT'),
--     ('CONTENT_CALENDAR');

-- -- -------------------------------------------------------------
-- -- L7. PROJECT_VISIBILITY_TYPES
-- --     Replaces: projects.visibility ENUM
-- --     Seed: PUBLIC, PRIVATE
-- -- -------------------------------------------------------------
-- CREATE TABLE project_visibility_types (
--     id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
--     name VARCHAR(50) NOT NULL,
--     CONSTRAINT pk_project_visibility_types PRIMARY KEY (id),
--     CONSTRAINT uq_project_visibility_types_name UNIQUE (name)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- INSERT INTO
--     project_visibility_types (name)
-- VALUES ('PUBLIC'),
--     ('PRIVATE');

-- -- -------------------------------------------------------------
-- -- L8. PROJECT_STATUSES
-- --     Replaces: projects.status ENUM
-- --     Seed: ACTIVE, ON_HOLD, COMPLETED, ARCHIVED
-- -- -------------------------------------------------------------
-- CREATE TABLE project_statuses (
--     id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
--     name VARCHAR(50) NOT NULL,
--     CONSTRAINT pk_project_statuses PRIMARY KEY (id),
--     CONSTRAINT uq_project_statuses_name UNIQUE (name)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- INSERT INTO
--     project_statuses (name)
-- VALUES ('ACTIVE'),
--     ('ON_HOLD'),
--     ('COMPLETED'),
--     ('ARCHIVED');

-- -- -------------------------------------------------------------
-- -- L9. SPRINT_STATUSES
-- --     Replaces: sprints.status ENUM
-- --     Seed: PLANNED, ACTIVE, COMPLETED
-- -- -------------------------------------------------------------
-- CREATE TABLE sprint_statuses (
--     id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
--     name VARCHAR(50) NOT NULL,
--     CONSTRAINT pk_sprint_statuses PRIMARY KEY (id),
--     CONSTRAINT uq_sprint_statuses_name UNIQUE (name)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- INSERT INTO
--     sprint_statuses (name)
-- VALUES ('PLANNED'),
--     ('ACTIVE'),
--     ('COMPLETED');

-- -- -------------------------------------------------------------
-- -- L10. TASK_TYPES
-- --      Replaces: tasks.task_type ENUM
-- --      Seed: STORY, BUG, TASK, EPIC, SUBTASK
-- -- -------------------------------------------------------------
-- CREATE TABLE task_types (
--     id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
--     name VARCHAR(50) NOT NULL,
--     CONSTRAINT pk_task_types PRIMARY KEY (id),
--     CONSTRAINT uq_task_types_name UNIQUE (name)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- INSERT INTO
--     task_types (name)
-- VALUES ('STORY'),
--     ('BUG'),
--     ('TASK'),
--     ('EPIC'),
--     ('SUBTASK');

-- -- -------------------------------------------------------------
-- -- L11. TASK_PRIORITIES
-- --      Replaces: tasks.priority ENUM
-- --      Seed: LOW, MEDIUM, HIGH, URGENT
-- -- -------------------------------------------------------------
-- CREATE TABLE task_priorities (
--     id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
--     name VARCHAR(50) NOT NULL,
--     display_order TINYINT UNSIGNED NOT NULL DEFAULT 1,
--     CONSTRAINT pk_task_priorities PRIMARY KEY (id),
--     CONSTRAINT uq_task_priorities_name UNIQUE (name)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- INSERT INTO
--     task_priorities (name, display_order)
-- VALUES ('LOW', 1),
--     ('MEDIUM', 2),
--     ('HIGH', 3),
--     ('URGENT', 4);

-- -- -------------------------------------------------------------
-- -- L12. TASK_STATUSES
-- --      Replaces: tasks.status ENUM
-- --      NOTE: This is NOT the same as sections (Kanban columns).
-- --        - task_status  = lifecycle state of the task itself
-- --          (TODO → IN_PROGRESS → IN_REVIEW → DONE / CANCELLED)
-- --        - sections     = the Kanban board column the card sits in
-- --          (PM-defined: "Design", "Dev", "QA", "Shipped")
-- --      A task can be in the "Dev" section but status = IN_REVIEW.
-- --      Seed: TODO, IN_PROGRESS, IN_REVIEW, DONE, CANCELLED
-- -- -------------------------------------------------------------
-- CREATE TABLE task_statuses (
--     id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
--     name VARCHAR(50) NOT NULL,
--     is_terminal TINYINT(1) NOT NULL DEFAULT 0, -- DONE/CANCELLED = terminal
--     display_order TINYINT UNSIGNED NOT NULL DEFAULT 1,
--     CONSTRAINT pk_task_statuses PRIMARY KEY (id),
--     CONSTRAINT uq_task_statuses_name UNIQUE (name)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- INSERT INTO
--     task_statuses (
--         name,
--         is_terminal,
--         display_order
--     )
-- VALUES ('TODO', 0, 1),
--     ('IN_PROGRESS', 0, 2),
--     ('IN_REVIEW', 0, 3),
--     ('DONE', 1, 4),
--     ('CANCELLED', 1, 5);

-- -- -------------------------------------------------------------
-- -- L13. DEPENDENCY_TYPES
-- --      Replaces: task_dependencies.dependency_type ENUM
-- --      Seed: BLOCKS, IS_BLOCKED_BY, RELATES_TO, DUPLICATES
-- --      Add more dependency kinds anytime without ALTER TABLE.
-- -- -------------------------------------------------------------
-- CREATE TABLE dependency_types (
--     id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
--     name VARCHAR(80) NOT NULL,
--     description VARCHAR(255) NULL,
--     CONSTRAINT pk_dependency_types PRIMARY KEY (id),
--     CONSTRAINT uq_dependency_types_name UNIQUE (name)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- INSERT INTO
--     dependency_types (name)
-- VALUES ('BLOCKS'),
--     ('IS_BLOCKED_BY'),
--     ('RELATES_TO'),
--     ('DUPLICATES');

-- -- -------------------------------------------------------------
-- -- L14. NOTIFICATION_CHANNELS
-- --      Replaces: notifications.channel ENUM
-- --      Seed: INAPP, EMAIL, SLACK
-- -- -------------------------------------------------------------
-- CREATE TABLE notification_channels (
--     id TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
--     name VARCHAR(50) NOT NULL,
--     CONSTRAINT pk_notification_channels PRIMARY KEY (id),
--     CONSTRAINT uq_notification_channels_name UNIQUE (name)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- INSERT INTO
--     notification_channels (name)
-- VALUES ('INAPP'),
--     ('EMAIL'),
--     ('SLACK');

-- -- =============================================================
-- --  SECTION 1 — USERS & AUTH
-- --  Tables: users, forget_password
-- -- =============================================================

-- -- -------------------------------------------------------------
-- -- 1. USERS
-- --    Platform-level table. role here is GLOBAL only.
-- --    SUPERADMIN = Plnify platform admin (manages all orgs)
-- --    USER       = anyone who signs up, can create/join workspaces
-- --    auth_provider_id → auth_providers lookup table
-- --    role_id          → user_roles lookup table
-- --    refresh_token stored as TEXT (long JWT / opaque token safe)
-- -- -------------------------------------------------------------
-- CREATE TABLE users (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     email VARCHAR(255) NOT NULL,
--     first_name VARCHAR(100) NOT NULL,
--     last_name VARCHAR(100) NOT NULL,
--     avatar_url VARCHAR(255) NULL,
--     auth_provider_id TINYINT UNSIGNED NOT NULL DEFAULT 1, -- FK → auth_providers (1=EMAIL)
--     auth_provider_uid VARCHAR(255) NULL, -- OAuth provider's user ID
--     password_hash VARCHAR(255) NULL, -- NULL for OAuth users
--     role_id TINYINT UNSIGNED NOT NULL DEFAULT 2, -- FK → user_roles (2=USER)
--     refresh_token TEXT NULL, -- current active refresh token
--     refresh_token_expires DATETIME NULL, -- when it expires
--     weekly_capacity_hours TINYINT UNSIGNED NOT NULL DEFAULT 40,
--     is_email_verified TINYINT(1) NOT NULL DEFAULT 0,
--     is_active TINYINT(1) NOT NULL DEFAULT 1,
--     last_login_at DATETIME NULL,
--     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
--     deleted_at DATETIME NULL,
--     CONSTRAINT pk_users PRIMARY KEY (id),
--     CONSTRAINT uq_users_email UNIQUE (email),
--     CONSTRAINT fk_users_auth_provider FOREIGN KEY (auth_provider_id) REFERENCES auth_providers (id),
--     CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES user_roles (id)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_users_email ON users (email);

-- CREATE INDEX idx_users_active ON users (is_active);

-- CREATE INDEX idx_users_provider ON users (
--     auth_provider_id,
--     auth_provider_uid
-- );

-- CREATE INDEX idx_users_active ON users (is_active);

-- CREATE INDEX idx_users_provider ON users (
--     auth_provider_id,
--     auth_provider_uid
-- );

-- -- -------------------------------------------------------------
-- -- 2. FORGET_PASSWORD
-- --    Stores OTP for email-based password reset flow.
-- --    One active OTP per user at a time (enforce in app layer).
-- -- -------------------------------------------------------------
-- CREATE TABLE forget_password (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     user_id INT UNSIGNED NOT NULL,
--     otp VARCHAR(6) NOT NULL,
--     expiration_time DATETIME NOT NULL,
--     is_password_changed TINYINT(1) NOT NULL DEFAULT 0,
--     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     CONSTRAINT pk_forget_password PRIMARY KEY (id),
--     CONSTRAINT fk_fp_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_fp_user ON forget_password (user_id);

-- -- =============================================================
-- --  SECTION 2 — ROLES & PERMISSIONS
-- --  Dynamic role system. No hardcoded role names.
-- --  Tables: permissions, roles, role_permissions
-- -- =============================================================

-- -- -------------------------------------------------------------
-- -- 3. PERMISSIONS
-- --    Flat list of all possible actions in the system.
-- --    scope_id → permission_scopes lookup table
-- -- -------------------------------------------------------------
-- CREATE TABLE permissions (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     name VARCHAR(100) NOT NULL,
--     description VARCHAR(255) NULL,
--     scope_id TINYINT UNSIGNED NOT NULL, -- FK → permission_scopes
--     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     CONSTRAINT pk_permissions PRIMARY KEY (id),
--     CONSTRAINT uq_permission_name UNIQUE (name),
--     CONSTRAINT fk_permissions_scope FOREIGN KEY (scope_id) REFERENCES permission_scopes (id)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- -- -- -------------------------------------------------------------
-- -- -- 4. ROLES
-- -- --    Workspace-scoped roles. Each workspace defines its own.
-- -- --    workspace_id = NULL only for GLOBAL scope (platform roles).
-- -- --    scope_id → permission_scopes lookup table
-- -- -- -------------------------------------------------------------
-- -- CREATE TABLE roles (
-- --     id           INT UNSIGNED     NOT NULL AUTO_INCREMENT,
-- --     workspace_id INT UNSIGNED     NULL,
-- --     name         VARCHAR(100)     NOT NULL,
-- --     scope_id     TINYINT UNSIGNED NOT NULL, -- FK → permission_scopes
-- --     is_default   TINYINT(1)       NOT NULL DEFAULT 0,
-- --     created_at   DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
-- --     updated_at   DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
-- --     CONSTRAINT pk_roles PRIMARY KEY (id),
-- --     CONSTRAINT uq_roles_name UNIQUE (workspace_id, name, scope_id),
-- --     CONSTRAINT fk_roles_workspace FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
-- --     CONSTRAINT fk_roles_scope FOREIGN KEY (scope_id) REFERENCES permission_scopes (id)
-- -- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- -- CREATE INDEX idx_roles_workspace ON roles (workspace_id);
-- -- CREATE INDEX idx_roles_scope     ON roles (scope_id);

-- -- -- -------------------------------------------------------------
-- -- -- 5. ROLE_PERMISSIONS
-- -- --    Maps which permissions belong to which role.
-- -- -- -------------------------------------------------------------
-- -- CREATE TABLE role_permissions (
-- --     role_id       INT UNSIGNED NOT NULL,
-- --     permission_id INT UNSIGNED NOT NULL,
-- --     CONSTRAINT pk_role_permissions PRIMARY KEY (role_id, permission_id),
-- --     CONSTRAINT fk_rp_role       FOREIGN KEY (role_id)       REFERENCES roles (id)       ON DELETE CASCADE,
-- --     CONSTRAINT fk_rp_permission FOREIGN KEY (permission_id) REFERENCES permissions (id) ON DELETE CASCADE
-- -- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- -- CREATE INDEX idx_rp_permission ON role_permissions (permission_id);

-- -- 1. Workspace Roles
-- CREATE TABLE workspace_roles (
--     id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
--     workspace_id INT UNSIGNED NOT NULL,
--     name VARCHAR(100) NOT NULL,
--     is_system TINYINT(1) DEFAULT 0, -- 1 = Owner/Admin/Member/Viewer (undeletable)
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
--     UNIQUE KEY uq_workspace_role (workspace_id, name) -- no duplicate role names per workspace
-- );

-- -- 2. Workspace Role Permissions
-- CREATE TABLE workspace_role_permissions (
--     workspace_role_id INT UNSIGNED NOT NULL,
--     permission_id INT UNSIGNED NOT NULL,
--     PRIMARY KEY (
--         workspace_role_id,
--         permission_id
--     ), -- composite PK, no duplicates
--     FOREIGN KEY (workspace_role_id) REFERENCES workspace_roles (id) ON DELETE CASCADE,
--     FOREIGN KEY (permission_id) REFERENCES permissions (id) ON DELETE CASCADE
-- );

-- -- 3. Project Roles
-- CREATE TABLE project_roles (
--     id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
--     project_id INT UNSIGNED NOT NULL,
--     workspace_id INT UNSIGNED NOT NULL, -- for easy workspace-scoped queries
--     name VARCHAR(100) NOT NULL,
--     is_system TINYINT(1) DEFAULT 0, -- 1 = Lead/Editor/Viewer (undeletable)
--     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
--     FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE,
--     FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
--     UNIQUE KEY uq_project_role (project_id, name) -- no duplicate role names per project
-- );

-- -- 4. Project Role Permissions
-- CREATE TABLE project_role_permissions (
--     project_role_id INT UNSIGNED NOT NULL,
--     permission_id INT UNSIGNED NOT NULL,
--     PRIMARY KEY (
--         project_role_id,
--         permission_id
--     ),
--     FOREIGN KEY (project_role_id) REFERENCES project_roles (id) ON DELETE CASCADE,
--     FOREIGN KEY (permission_id) REFERENCES permissions (id) ON DELETE CASCADE
-- );

-- -- =============================================================
-- --  SECTION 3 — WORKSPACE
-- --  Tables: workspaces, workspace_members, workspace_invitations
-- -- =============================================================

-- -- -------------------------------------------------------------
-- -- 6. WORKSPACES
-- --    plan_id → workspace_plans lookup table
-- -- -------------------------------------------------------------
-- CREATE TABLE workspaces (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     user_id INT UNSIGNED NOT NULL,
--     name VARCHAR(120) NOT NULL,
--     slug VARCHAR(80) NOT NULL,
--     description TEXT NULL,
--     plan_id TINYINT UNSIGNED NOT NULL DEFAULT 1, -- FK → workspace_plans (1=FREE)
--     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
--     deleted_at DATETIME NULL,
--     CONSTRAINT pk_workspaces PRIMARY KEY (id),
--     CONSTRAINT uq_workspaces_slug UNIQUE (slug),
--     CONSTRAINT fk_workspaces_user FOREIGN KEY (user_id) REFERENCES users (id),
--     CONSTRAINT fk_workspaces_plan FOREIGN KEY (plan_id) REFERENCES workspace_plans (id)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_workspaces_user ON workspaces (user_id);

-- CREATE INDEX idx_workspaces_plan ON workspaces (plan_id);

-- -- -------------------------------------------------------------
-- -- 7. WORKSPACE_MEMBERS
-- -- -------------------------------------------------------------
-- CREATE TABLE workspace_members (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     workspace_id INT UNSIGNED NOT NULL,
--     user_id INT UNSIGNED NOT NULL,
--     role_id INT UNSIGNED NOT NULL,
--     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
--     deleted_at DATETIME NULL,
--     CONSTRAINT pk_workspace_members PRIMARY KEY (id),
--     CONSTRAINT uq_workspace_member UNIQUE (workspace_id, user_id),
--     CONSTRAINT fk_wm_workspace FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
--     CONSTRAINT fk_wm_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
--     CONSTRAINT fk_wm_role FOREIGN KEY (role_id) REFERENCES roles (id)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_wm_user ON workspace_members (user_id);

-- CREATE INDEX idx_wm_workspace ON workspace_members (workspace_id);

-- CREATE INDEX idx_wm_role ON workspace_members (role_id);

-- -- -------------------------------------------------------------
-- -- 8. WORKSPACE_INVITATIONS
-- --    status_id  → invitation_statuses lookup table
-- --    deleted_at added for soft-delete (cancel accidental invites)
-- -- -------------------------------------------------------------
-- CREATE TABLE workspace_invitations (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     workspace_id INT UNSIGNED NOT NULL,
--     invited_by INT UNSIGNED NOT NULL,
--     email VARCHAR(255) NOT NULL,
--     role_id INT UNSIGNED NOT NULL,
--     token VARCHAR(255) NOT NULL,
--     expires_at DATETIME NOT NULL,
--     status_id TINYINT UNSIGNED NOT NULL DEFAULT 1, -- FK → invitation_statuses (1=PENDING)
--     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
--     deleted_at DATETIME NULL, -- soft-delete: cancel accidental invites
--     CONSTRAINT pk_workspace_invitations PRIMARY KEY (id),
--     CONSTRAINT uq_invite_token UNIQUE (token),
--     CONSTRAINT uq_invite_pending UNIQUE (workspace_id, email),
--     CONSTRAINT fk_wi_workspace FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
--     CONSTRAINT fk_wi_invited_by FOREIGN KEY (invited_by) REFERENCES users (id),
--     CONSTRAINT fk_wi_role FOREIGN KEY (role_id) REFERENCES roles (id),
--     CONSTRAINT fk_wi_status FOREIGN KEY (status_id) REFERENCES invitation_statuses (id)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_wi_email ON workspace_invitations (email);

-- CREATE INDEX idx_wi_workspace ON workspace_invitations (workspace_id);

-- CREATE INDEX idx_wi_status ON workspace_invitations (status_id, expires_at);

-- -- =============================================================
-- --  SECTION 4 — PROJECTS
-- --  Tables: projects, project_members, project_invitations
-- -- =============================================================

-- -- -------------------------------------------------------------
-- -- 9. PROJECTS
-- --    template_type_id  → project_template_types lookup table
-- --    visibility_type_id → project_visibility_types lookup table
-- --    status_id         → project_statuses lookup table
-- -- -------------------------------------------------------------
-- CREATE TABLE projects (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     workspace_id INT UNSIGNED NOT NULL,
--     user_id INT UNSIGNED NOT NULL,
--     name VARCHAR(200) NOT NULL,
--     description TEXT NULL,
--     template_type_id TINYINT UNSIGNED NOT NULL DEFAULT 1, -- FK → project_template_types (1=KANBAN)
--     visibility_type_id TINYINT UNSIGNED NOT NULL DEFAULT 2, -- FK → project_visibility_types (2=PRIVATE)
--     status_id TINYINT UNSIGNED NOT NULL DEFAULT 1, -- FK → project_statuses (1=ACTIVE)
--     start_date DATE NULL,
--     end_date DATE NULL,
--     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
--     deleted_at DATETIME NULL,
--     CONSTRAINT pk_projects PRIMARY KEY (id),
--     CONSTRAINT fk_projects_workspace FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
--     CONSTRAINT fk_projects_user FOREIGN KEY (user_id) REFERENCES users (id),
--     CONSTRAINT fk_projects_template_type FOREIGN KEY (template_type_id) REFERENCES project_template_types (id),
--     CONSTRAINT fk_projects_visibility FOREIGN KEY (visibility_type_id) REFERENCES project_visibility_types (id),
--     CONSTRAINT fk_projects_status FOREIGN KEY (status_id) REFERENCES project_statuses (id)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_projects_workspace ON projects (workspace_id);

-- CREATE INDEX idx_projects_status ON projects (workspace_id, status_id);

-- CREATE INDEX idx_projects_visibility ON projects (
--     workspace_id,
--     visibility_type_id
-- );

-- CREATE INDEX idx_projects_dates ON projects (start_date, end_date);

-- CREATE INDEX idx_projects_status ON projects (workspace_id, status_id);

-- CREATE INDEX idx_projects_visibility ON projects (
--     workspace_id,
--     visibility_type_id
-- );

-- CREATE INDEX idx_projects_dates ON projects (start_date, end_date);

-- -- -------------------------------------------------------------
-- -- 10. PROJECT_MEMBERS
-- -- -------------------------------------------------------------
-- CREATE TABLE project_members (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     project_id INT UNSIGNED NOT NULL,
--     user_id INT UNSIGNED NOT NULL,
--     role_id INT UNSIGNED NOT NULL,
--     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
--     deleted_at DATETIME NULL,
--     CONSTRAINT pk_project_members PRIMARY KEY (id),
--     CONSTRAINT uq_project_member UNIQUE (project_id, user_id),
--     CONSTRAINT fk_pm_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE,
--     CONSTRAINT fk_pm_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
--     CONSTRAINT fk_pm_role FOREIGN KEY (role_id) REFERENCES roles (id)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_pm_project ON project_members (project_id);

-- CREATE INDEX idx_pm_user ON project_members (user_id);

-- CREATE INDEX idx_pm_role ON project_members (role_id);

-- -- -------------------------------------------------------------
-- -- 11. PROJECT_INVITATIONS
-- --     status_id  → invitation_statuses lookup table
-- --     deleted_at added for soft-delete (cancel accidental invites)
-- -- -------------------------------------------------------------
-- CREATE TABLE project_invitations (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     project_id INT UNSIGNED NOT NULL,
--     invited_by INT UNSIGNED NOT NULL,
--     user_id INT UNSIGNED NOT NULL,
--     role_id INT UNSIGNED NOT NULL,
--     status_id TINYINT UNSIGNED NOT NULL DEFAULT 1, -- FK → invitation_statuses (1=PENDING)
--     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
--     deleted_at DATETIME NULL, -- soft-delete: cancel accidental invites
--     CONSTRAINT pk_project_invitations PRIMARY KEY (id),
--     CONSTRAINT uq_project_invitation UNIQUE (project_id, user_id),
--     CONSTRAINT fk_pi_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE,
--     CONSTRAINT fk_pi_invited_by FOREIGN KEY (invited_by) REFERENCES users (id),
--     CONSTRAINT fk_pi_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
--     CONSTRAINT fk_pi_role FOREIGN KEY (role_id) REFERENCES roles (id),
--     CONSTRAINT fk_pi_status FOREIGN KEY (status_id) REFERENCES invitation_statuses (id)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_pi_project ON project_invitations (project_id);

-- CREATE INDEX idx_pi_user ON project_invitations (user_id);

-- CREATE INDEX idx_pi_status ON project_invitations (project_id, status_id);

-- -- =============================================================
-- --  SECTION 5 — SECTIONS & TAGS
-- --  Tables: sections, tags, task_tags
-- --
-- --  NOTE on sections vs task status:
-- --    sections   = Kanban columns (PM-defined: "Design","Dev","QA")
-- --    task_status = lifecycle of the task (TODO→IN_PROGRESS→DONE)
-- --    These are independent. A card in "Dev" section can be IN_REVIEW.
-- -- =============================================================

-- -- -------------------------------------------------------------
-- -- 12. SECTIONS (Kanban columns — fully dynamic, PM-defined)
-- -- -------------------------------------------------------------
-- CREATE TABLE sections (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     project_id INT UNSIGNED NOT NULL,
--     name VARCHAR(100) NOT NULL,
--     display_order SMALLINT NOT NULL DEFAULT 1,
--     color VARCHAR(7) NULL,
--     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
--     deleted_at DATETIME NULL,
--     CONSTRAINT pk_sections PRIMARY KEY (id),
--     CONSTRAINT uq_section_name UNIQUE (project_id, name),
--     CONSTRAINT fk_sections_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_sections_project ON sections (project_id, display_order);

-- -- -------------------------------------------------------------
-- -- 13. TAGS
-- -- -------------------------------------------------------------
-- CREATE TABLE tags (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     workspace_id INT UNSIGNED NOT NULL,
--     name VARCHAR(50) NOT NULL,
--     color VARCHAR(7) NULL,
--     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     CONSTRAINT pk_tags PRIMARY KEY (id),
--     CONSTRAINT uq_tag_name UNIQUE (workspace_id, name),
--     CONSTRAINT fk_tags_workspace FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_tags_workspace ON tags (workspace_id);

-- -- -------------------------------------------------------------
-- -- 14. TASK_TAGS
-- -- -------------------------------------------------------------
-- CREATE TABLE task_tags (
--     task_id INT UNSIGNED NOT NULL,
--     tag_id INT UNSIGNED NOT NULL,
--     CONSTRAINT pk_task_tags PRIMARY KEY (task_id, tag_id),
--     CONSTRAINT fk_tt_task FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE,
--     CONSTRAINT fk_tt_tag FOREIGN KEY (tag_id) REFERENCES tags (id) ON DELETE CASCADE
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_tt_tag ON task_tags (tag_id);

-- -- =============================================================
-- --  SECTION 6 — SPRINTS
-- --  Tables: sprints, sprint_daily_snapshots
-- -- =============================================================

-- -- -------------------------------------------------------------
-- -- 15. SPRINTS
-- --     status_id → sprint_statuses lookup table
-- -- -------------------------------------------------------------
-- CREATE TABLE sprints (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     project_id INT UNSIGNED NOT NULL,
--     name VARCHAR(150) NOT NULL,
--     goal TEXT NULL,
--     status_id TINYINT UNSIGNED NOT NULL DEFAULT 1, -- FK → sprint_statuses (1=PLANNED)
--     start_date DATE NOT NULL,
--     end_date DATE NOT NULL,
--     planned_points SMALLINT NOT NULL DEFAULT 0,
--     completed_points SMALLINT NOT NULL DEFAULT 0,
--     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
--     CONSTRAINT pk_sprints PRIMARY KEY (id),
--     CONSTRAINT fk_sprints_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE,
--     CONSTRAINT fk_sprints_status FOREIGN KEY (status_id) REFERENCES sprint_statuses (id)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_sprints_project ON sprints (project_id);

-- CREATE INDEX idx_sprints_status ON sprints (project_id, status_id);

-- CREATE INDEX idx_sprints_dates ON sprints (start_date, end_date);

-- CREATE INDEX idx_sprints_status ON sprints (project_id, status_id);

-- CREATE INDEX idx_sprints_dates ON sprints (start_date, end_date);

-- -- -------------------------------------------------------------
-- -- 16. SPRINT_DAILY_SNAPSHOTS
-- -- -------------------------------------------------------------
-- CREATE TABLE sprint_daily_snapshots (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     sprint_id INT UNSIGNED NOT NULL,
--     snapshot_date DATE NOT NULL,
--     total_points SMALLINT NOT NULL DEFAULT 0,
--     completed_points SMALLINT NOT NULL DEFAULT 0,
--     remaining_points SMALLINT NOT NULL DEFAULT 0,
--     added_points SMALLINT NOT NULL DEFAULT 0,
--     total_tasks SMALLINT NOT NULL DEFAULT 0,
--     completed_tasks SMALLINT NOT NULL DEFAULT 0,
--     CONSTRAINT pk_sprint_snapshots PRIMARY KEY (id),
--     CONSTRAINT uq_sprint_snapshot UNIQUE (sprint_id, snapshot_date),
--     CONSTRAINT fk_snapshot_sprint FOREIGN KEY (sprint_id) REFERENCES sprints (id) ON DELETE CASCADE
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_snapshots_sprint_date ON sprint_daily_snapshots (sprint_id, snapshot_date);

-- -- =============================================================
-- --  SECTION 7 — TASKS (Core Entity)
-- --  Tables: tasks, task_assignees, task_dependencies, task_attachments
-- -- =============================================================

-- -- -------------------------------------------------------------
-- -- 17. TASKS
-- --     task_type_id → task_types lookup table
-- --     priority_id  → task_priorities lookup table
-- --     status_id    → task_statuses lookup table
-- --     workspace_id is present directly (avoid joins for tenancy checks)
-- -- -------------------------------------------------------------
-- CREATE TABLE tasks (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     workspace_id INT UNSIGNED NOT NULL, -- denormalized for fast tenancy checks (no join needed)
--     project_id INT UNSIGNED NOT NULL,
--     user_id INT UNSIGNED NOT NULL, -- creator
--     section_id INT UNSIGNED NULL, -- NULL = backlog
--     sprint_id INT UNSIGNED NULL, -- NULL = not in sprint
--     parent_task_id INT UNSIGNED NULL, -- NULL = root task
--     title VARCHAR(500) NOT NULL,
--     description_md MEDIUMTEXT NULL,
--     task_type_id TINYINT UNSIGNED NOT NULL DEFAULT 3, -- FK → task_types (3=TASK)
--     priority_id TINYINT UNSIGNED NOT NULL DEFAULT 2, -- FK → task_priorities (2=MEDIUM)
--     status_id TINYINT UNSIGNED NOT NULL DEFAULT 1, -- FK → task_statuses (1=TODO)
--     story_points TINYINT UNSIGNED NULL,
--     subtask_level TINYINT UNSIGNED NOT NULL DEFAULT 0,
--     start_date DATE NULL,
--     due_date DATE NULL,
--     completed_at DATETIME NULL,
--     estimated_hours SMALLINT UNSIGNED NULL,
--     logged_hours SMALLINT UNSIGNED NOT NULL DEFAULT 0,
--     progress_pct DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
--     is_archived TINYINT(1) NOT NULL DEFAULT 0,
--     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
--     deleted_at DATETIME NULL,
--     CONSTRAINT pk_tasks PRIMARY KEY (id),
--     CONSTRAINT chk_subtask_level CHECK (subtask_level <= 3),
--     CONSTRAINT chk_progress CHECK (
--         progress_pct BETWEEN 0 AND 100
--     ),
--     CONSTRAINT fk_tasks_workspace FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
--     CONSTRAINT fk_tasks_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE,
--     CONSTRAINT fk_tasks_user FOREIGN KEY (user_id) REFERENCES users (id),
--     CONSTRAINT fk_tasks_section FOREIGN KEY (section_id) REFERENCES sections (id) ON DELETE SET NULL,
--     CONSTRAINT fk_tasks_sprint FOREIGN KEY (sprint_id) REFERENCES sprints (id) ON DELETE SET NULL,
--     CONSTRAINT fk_tasks_parent FOREIGN KEY (parent_task_id) REFERENCES tasks (id) ON DELETE CASCADE,
--     CONSTRAINT fk_tasks_type FOREIGN KEY (task_type_id) REFERENCES task_types (id),
--     CONSTRAINT fk_tasks_priority FOREIGN KEY (priority_id) REFERENCES task_priorities (id),
--     CONSTRAINT fk_tasks_status FOREIGN KEY (status_id) REFERENCES task_statuses (id)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_tasks_project ON tasks (project_id);

-- CREATE INDEX idx_tasks_workspace ON tasks (workspace_id);

-- CREATE INDEX idx_tasks_section ON tasks (section_id);

-- CREATE INDEX idx_tasks_sprint ON tasks (sprint_id);

-- CREATE INDEX idx_tasks_parent ON tasks (parent_task_id);

-- CREATE INDEX idx_tasks_status ON tasks (project_id, status_id);

-- CREATE INDEX idx_tasks_priority ON tasks (project_id, priority_id);

-- CREATE INDEX idx_tasks_archived ON tasks (project_id, is_archived);

-- CREATE INDEX idx_tasks_gantt ON tasks (
--     project_id,
--     start_date,
--     due_date
-- );

-- CREATE INDEX idx_tasks_burndown ON tasks (
--     sprint_id,
--     status_id,
--     story_points
-- );

-- CREATE INDEX idx_tasks_hours ON tasks (
--     project_id,
--     estimated_hours,
--     logged_hours
-- );

-- CREATE INDEX idx_tasks_updated ON tasks (project_id, updated_at);

-- CREATE FULLTEXT INDEX idx_tasks_fulltext ON tasks (title, description_md);

-- -- -------------------------------------------------------------
-- -- 18. TASK_ASSIGNEES
-- --     assigned_by = who assigned this task to the user
-- -- -------------------------------------------------------------
-- CREATE TABLE task_assignees (
--     task_id INT UNSIGNED NOT NULL,
--     user_id INT UNSIGNED NOT NULL,
--     assigned_by INT UNSIGNED NOT NULL, -- who did the assigning
--     assigned_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
--     deleted_at DATETIME NULL,
--     CONSTRAINT pk_task_assignees PRIMARY KEY (task_id, user_id),
--     CONSTRAINT fk_ta_task FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE,
--     CONSTRAINT fk_ta_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
--     CONSTRAINT fk_ta_assigner FOREIGN KEY (assigned_by) REFERENCES users (id) ON DELETE CASCADE
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_ta_user ON task_assignees (user_id);

-- CREATE INDEX idx_ta_task ON task_assignees (task_id);

-- -- -------------------------------------------------------------
-- -- 19. TASK_DEPENDENCIES
-- --     dependency_type_id → dependency_types lookup table
-- --     Separate table means you can add new dependency kinds
-- --     (CLONES, FIXES, etc.) without any ALTER TABLE.
-- -- -------------------------------------------------------------
-- CREATE TABLE task_dependencies (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     blocking_task_id INT UNSIGNED NOT NULL,
--     dependent_task_id INT UNSIGNED NOT NULL,
--     dependency_type_id TINYINT UNSIGNED NOT NULL DEFAULT 1, -- FK → dependency_types (1=BLOCKS)
--     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     CONSTRAINT pk_task_deps PRIMARY KEY (id),
--     CONSTRAINT uq_task_deps UNIQUE (
--         blocking_task_id,
--         dependent_task_id,
--         dependency_type_id
--     ),
--     CONSTRAINT chk_no_self_dep CHECK (
--         blocking_task_id <> dependent_task_id
--     ),
--     CONSTRAINT fk_dep_blocker FOREIGN KEY (blocking_task_id) REFERENCES tasks (id) ON DELETE CASCADE,
--     CONSTRAINT fk_dep_dependent FOREIGN KEY (dependent_task_id) REFERENCES tasks (id) ON DELETE CASCADE,
--     CONSTRAINT fk_dep_type FOREIGN KEY (dependency_type_id) REFERENCES dependency_types (id)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_deps_blocking ON task_dependencies (blocking_task_id);

-- CREATE INDEX idx_deps_dependent ON task_dependencies (dependent_task_id);

-- CREATE INDEX idx_deps_dependent ON task_dependencies (dependent_task_id);

-- -- -------------------------------------------------------------
-- -- 20. TASK_ATTACHMENTS
-- -- -------------------------------------------------------------
-- CREATE TABLE task_attachments (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     task_id INT UNSIGNED NOT NULL,
--     uploaded_by INT UNSIGNED NOT NULL,
--     file_name VARCHAR(255) NOT NULL,
--     file_url VARCHAR(1000) NOT NULL,
--     file_size_bytes INT UNSIGNED NOT NULL,
--     mime_type VARCHAR(100) NOT NULL,
--     uploaded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     CONSTRAINT pk_attachments PRIMARY KEY (id),
--     CONSTRAINT chk_file_size CHECK (file_size_bytes <= 26214400),
--     CONSTRAINT fk_attach_task FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE,
--     CONSTRAINT fk_attach_user FOREIGN KEY (uploaded_by) REFERENCES users (id)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_attachments_task ON task_attachments (task_id);

-- -- =============================================================
-- --  SECTION 8 — COLLABORATION
-- --  Tables: comments, comment_mentions
-- -- =============================================================

-- -- -------------------------------------------------------------
-- -- 21. COMMENTS
-- -- -------------------------------------------------------------
-- CREATE TABLE comments (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     task_id INT UNSIGNED NOT NULL,
--     user_id INT UNSIGNED NOT NULL,
--     body_markdown MEDIUMTEXT NOT NULL,
--     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
--     CONSTRAINT pk_comments PRIMARY KEY (id),
--     CONSTRAINT fk_comments_task FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE,
--     CONSTRAINT fk_comments_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_comments_task ON comments (task_id, created_at);

-- CREATE INDEX idx_comments_user ON comments (user_id);

-- CREATE FULLTEXT INDEX idx_comments_fulltext ON comments (body_markdown);

-- -- -------------------------------------------------------------
-- -- 22. COMMENT_MENTIONS
-- -- -------------------------------------------------------------
-- CREATE TABLE comment_mentions (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     comment_id INT UNSIGNED NOT NULL,
--     task_id INT UNSIGNED NOT NULL,
--     mentioned_user_id INT UNSIGNED NOT NULL,
--     CONSTRAINT pk_mentions PRIMARY KEY (id),
--     CONSTRAINT uq_mentions UNIQUE (comment_id, mentioned_user_id),
--     CONSTRAINT fk_mention_comment FOREIGN KEY (comment_id) REFERENCES comments (id) ON DELETE CASCADE,
--     CONSTRAINT fk_mention_user FOREIGN KEY (mentioned_user_id) REFERENCES users (id) ON DELETE CASCADE,
--     CONSTRAINT fk_mention_task FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_mentions_user ON comment_mentions (mentioned_user_id);

-- CREATE INDEX idx_mentions_task ON comment_mentions (task_id);

-- -- =============================================================
-- --  SECTION 9 — AUDIT & NOTIFICATIONS
-- --  Tables: activity_logs, notifications
-- -- =============================================================

-- -- -------------------------------------------------------------
-- -- 23. ACTIVITY_LOGS
-- -- -------------------------------------------------------------
-- CREATE TABLE activity_logs (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     task_id INT UNSIGNED NOT NULL,
--     actor_id INT UNSIGNED NOT NULL,
--     event_type VARCHAR(60) NOT NULL,
--     old_value_json JSON NULL,
--     new_value_json JSON NULL,
--     occurred_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
--     CONSTRAINT pk_activity_logs PRIMARY KEY (id),
--     CONSTRAINT fk_al_task FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE,
--     CONSTRAINT fk_al_actor FOREIGN KEY (actor_id) REFERENCES users (id)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_al_task ON activity_logs (task_id, occurred_at);

-- CREATE INDEX idx_al_actor ON activity_logs (actor_id);

-- CREATE INDEX idx_al_event ON activity_logs (event_type, occurred_at);

-- -- -------------------------------------------------------------
-- -- 24. NOTIFICATIONS
-- --     channel_id → notification_channels lookup table
-- -- -------------------------------------------------------------
-- CREATE TABLE notifications (
--     id INT UNSIGNED NOT NULL AUTO_INCREMENT,
--     user_id INT UNSIGNED NOT NULL,
--     triggered_by INT UNSIGNED NULL,
--     task_id INT UNSIGNED NULL,
--     type VARCHAR(80) NOT NULL,
--     channel_id TINYINT UNSIGNED NOT NULL DEFAULT 1, -- FK → notification_channels (1=INAPP)
--     message VARCHAR(500) NOT NULL,
--     is_read TINYINT(1) NOT NULL DEFAULT 0,
--     created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--     CONSTRAINT pk_notifications PRIMARY KEY (id),
--     CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
--     CONSTRAINT fk_notif_trigger FOREIGN KEY (triggered_by) REFERENCES users (id) ON DELETE SET NULL,
--     CONSTRAINT fk_notif_task FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE SET NULL,
--     CONSTRAINT fk_notif_channel FOREIGN KEY (channel_id) REFERENCES notification_channels (id)
-- ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- CREATE INDEX idx_notif_user_unread ON notifications (user_id, is_read, created_at);

-- CREATE INDEX idx_notif_task ON notifications (task_id);

-- CREATE INDEX idx_notif_channel ON notifications (channel_id, is_read);

-- CREATE INDEX idx_notif_task ON notifications (task_id);

-- CREATE INDEX idx_notif_channel ON notifications (channel_id, is_read);

-- -- =============================================================
-- SET FOREIGN_KEY_CHECKS = 1;

-- -- =============================================================
-- --  REFERENCE QUERIES  (updated for v5 — joins to lookup tables)
-- -- =============================================================

-- -- BURNDOWN CHART (unchanged)
-- -- SELECT snapshot_date, remaining_points, completed_points, total_points
-- -- FROM sprint_daily_snapshots
-- -- WHERE sprint_id = ?
-- -- ORDER BY snapshot_date ASC;

-- -- GANTT CHART
-- -- SELECT t.id, t.title, t.start_date, t.due_date,
-- --        ts.name AS status, t.progress_pct,
-- --        GROUP_CONCAT(CONCAT(u.first_name,' ',u.last_name)) AS assignees
-- -- FROM tasks t
-- -- JOIN task_statuses ts   ON ts.id = t.status_id
-- -- LEFT JOIN task_assignees ta ON ta.task_id = t.id
-- -- LEFT JOIN users u           ON u.id = ta.user_id
-- -- WHERE t.project_id = ?
-- --   AND t.start_date IS NOT NULL AND t.due_date IS NOT NULL
-- --   AND t.is_archived = 0 AND t.deleted_at IS NULL
-- -- GROUP BY t.id ORDER BY t.start_date ASC;

-- -- KANBAN BOARD
-- -- SELECT s.id, s.name, s.display_order, s.color,
-- --        t.id, t.title, tp.name AS priority, ts.name AS status, t.story_points
-- -- FROM sections s
-- -- LEFT JOIN tasks t          ON t.section_id = s.id AND t.is_archived = 0 AND t.deleted_at IS NULL
-- -- LEFT JOIN task_priorities tp ON tp.id = t.priority_id
-- -- LEFT JOIN task_statuses ts   ON ts.id = t.status_id
-- -- WHERE s.project_id = ? AND s.deleted_at IS NULL
-- -- ORDER BY s.display_order, t.created_at;

-- -- WORKLOAD / RESOURCE VIEW (workspace_id on tasks — no project join needed for tenancy)
-- -- SELECT u.id, CONCAT(u.first_name,' ',u.last_name) AS name,
-- --        u.weekly_capacity_hours,
-- --        SUM(t.estimated_hours) AS total_assigned_hours,
-- --        ROUND(SUM(t.estimated_hours) / u.weekly_capacity_hours * 100, 1) AS load_pct
-- -- FROM users u
-- -- JOIN task_assignees ta ON ta.user_id = u.id
-- -- JOIN tasks t           ON t.id = ta.task_id
-- -- JOIN task_statuses ts  ON ts.id = t.status_id AND ts.is_terminal = 0
-- -- WHERE t.workspace_id = ? AND t.deleted_at IS NULL
-- -- GROUP BY u.id HAVING total_assigned_hours > u.weekly_capacity_hours;

-- -- TASK DEPENDENCIES — what is blocking a task?
-- -- SELECT dt.name AS dependency_type,
-- --        bt.id, bt.title AS blocking_task,
-- --        dep.id, dep.title AS dependent_task
-- -- FROM task_dependencies td
-- -- JOIN dependency_types dt ON dt.id = td.dependency_type_id
-- -- JOIN tasks bt            ON bt.id = td.blocking_task_id
-- -- JOIN tasks dep           ON dep.id = td.dependent_task_id
-- -- WHERE td.dependent_task_id = ?;

-- -- WHO ASSIGNED ME THIS TASK?
-- -- SELECT ta.assigned_at, CONCAT(u.first_name,' ',u.last_name) AS assigned_by
-- -- FROM task_assignees ta
-- -- JOIN users u ON u.id = ta.assigned_by
-- -- WHERE ta.task_id = ? AND ta.user_id = ?;