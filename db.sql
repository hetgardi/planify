-- =============================================================
--  Collaborative Task & Project Management Tool
--  MySQL Schema — Normalized (3NF) with Indexing
--  Generated for: Jira-like SaaS Application
-- =============================================================

SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = 'STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO';

-- =============================================================
-- 1. ROLES
--    Stores both workspace-level and project-level roles.
--    scope = 'workspace' | 'project'
--    permissions_json = ["create_project","delete_task", ...]
-- =============================================================
-- CREATE TABLE roles (
--    id             INT            AUTO_INCREMENT,
--    name           ENUM("SUPERADMIN", "ADMIN", "USER")    NOT NULL DEFAULT "USER",           -- e.g. 'workspace_admin', 'project_manager'
--    scope          ENUM("GLOBAL", "WORKSPACE", 'PROJECT') NOT NULL,
--    permissions_json JSON         NOT NULL,
--    created_at     DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,

--    CONSTRAINT pk_roles PRIMARY KEY (id),
--    CONSTRAINT uq_roles_name_scope UNIQUE (name, scope)
-- ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================
-- 2. USERS
-- =============================================================
CREATE TABLE users (
    id                    INT UNSIGNED  AUTO_INCREMENT,
   -- workspace_id          CHAR(36)      NOT NULL,
   -- workspace_role_id     CHAR(36)      NOT NULL,           -- FK → roles (scope='workspace')
    email                 VARCHAR(255)  NOT NULL,
    first_name            VARCHAR(100)  NOT NULL,
    last_name             VARCHAR(100)  NOT NULL,
    avatar_url            VARCHAR(255)  NULL,
    auth_provider         ENUM('EMAIL','GOOGLE','MICROSOFT') NOT NULL DEFAULT 'EMAIL',
    auth_provider_id      VARCHAR(255)  NULL,
    password_hash         VARCHAR(255)  NULL,               -- NULL when using OAuth
    role                  ENUM("SUPERADMIN", "USER")    NOT NULL DEFAULT "USER", 

    weekly_capacity_hours TINYINT UNSIGNED NOT NULL DEFAULT 40,
    is_email_verified     BOOLEAN       DEFAULT FALSE,
    is_active             TINYINT(1)    NOT NULL DEFAULT 1,
    last_login_at         DATETIME      NULL,
    
    created_at            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at            DATETIME      DEFAULT NULL,

    CONSTRAINT pk_users             PRIMARY KEY (id),
    CONSTRAINT uq_users_email       UNIQUE (email)
    
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE INDEX idx_users_email ON users (email);

CREATE TABLE forget_password (
    id                    INT UNSIGNED  AUTO_INCREMENT,
    user_id               INT UNSIGNED  NOT NULL,
    otp                   VARCHAR(6)    NOT NULL,
    expiration_time       DATETIME      NOT NULL,
    is_password_changed   BOOLEAN       NOT NULL DEFAULT FALSE,

    created_at            DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT pk_forget_password             PRIMARY KEY (id),
    CONSTRAINT fk_forget_password_users       FOREIGN KEY (user_id) REFERENCES users (id)
    
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



-- =============================================================
-- 4. USER_PREFERENCES  (1-to-1 with users)
-- =============================================================
CREATE TABLE user_preferences (
    user_id            CHAR(36)     NOT NULL,
    notify_email       TINYINT(1)   NOT NULL DEFAULT 0,
    notify_inapp       TINYINT(1)   NOT NULL DEFAULT 1,
    notify_slack       TINYINT(1)   NOT NULL DEFAULT 0,
    slack_webhook_url  VARCHAR(500) NULL,
    timezone           VARCHAR(60)  NOT NULL DEFAULT 'UTC',
    theme              ENUM('light','dark','system') NOT NULL DEFAULT 'system',
    updated_at         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_user_preferences PRIMARY KEY (user_id),
    CONSTRAINT fk_userprefs_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- CONSTRAINT fk_users_role        FOREIGN KEY (workspace_role_id) REFERENCES roles (id)
-- CREATE INDEX idx_users_workspace   ON users (workspace_id);
-- CREATE INDEX idx_users_role        ON users (workspace_role_id);
-- CREATE INDEX idx_users_active      ON users (workspace_id, is_active);

-- =============================================================
-- 3. WORKSPACES
-- =============================================================
CREATE TABLE workspaces (
    id             INT UNSIGNED   NOT NULL AUTO_INCREMENT,
    user_id        INT UNSIGNED   NOT NULL,

    name           VARCHAR(120)   NOT NULL,
    slug           VARCHAR(80)    NOT NULL,
    plan           ENUM('FREE','PRO','BUSINESS','ENTERPRISE') NOT NULL DEFAULT 'FREE',
    
    created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at     DATETIME      DEFAULT NULL,

    CONSTRAINT pk_workspaces        PRIMARY KEY (id),
    CONSTRAINT uq_workspaces_slug   UNIQUE (slug),
    CONSTRAINT fk_workspaces_users  FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =============================================================
-- 4. WORKSPACE MEMBER
-- =============================================================
CREATE TABLE workspace_members (
    id             INT UNSIGNED   NOT NULL AUTO_INCREMENT,
    workspace_id   INT UNSIGNED   NOT NULL,
    user_id        INT UNSIGNED   NOT NULL,

    role           varchar(30) NOT NULL DEFAULT 'GUEST',
    
    created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at     DATETIME      DEFAULT NULL,
    permissions    JSON          NULL DEFAULT (JSON_OBJECT())
    CONSTRAINT pk_workspace_members        PRIMARY KEY (id),
    CONSTRAINT uq_workspace_members_workspace_id_user_id   UNIQUE (workspace_id, user_id),
    CONSTRAINT fk_workspace_members_workspaces  FOREIGN KEY (workspace_id) REFERENCES  workspaces(id),
    CONSTRAINT fk_workspace_members_users  FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =============================================================
-- 5. WORKSPACE INVITATION
-- =============================================================
CREATE TABLE workspace_invitations (
    id             INT UNSIGNED   NOT NULL AUTO_INCREMENT,
    workspace_id   INT UNSIGNED   NOT NULL,
    user_id        INT UNSIGNED   NOT NULL,
    invited_by     INT UNSIGNED   NOT NULL,

    status         ENUM('PENDING', 'ACCEPTED', 'REJECTED') NOT NULL DEFAULT 'REJECTED',

    created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at     DATETIME      DEFAULT NULL,

    CONSTRAINT pk_workspace_invitations        PRIMARY KEY (id),
    CONSTRAINT fk_workspace_invitations_workspaces  FOREIGN KEY (workspace_id) REFERENCES  workspaces(id),
    CONSTRAINT fk_workspace_invitations_users  FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================
-- 6. PROJECTS
-- =============================================================
CREATE TABLE projects (
    id             INT UNSIGNED      NOT NULL AUTO_INCREMENT,
    workspace_id   INT UNSIGNED      NOT NULL,
    user_id        INT UNSIGNED      NOT NULL,

    name           VARCHAR(200)  NOT NULL,
    description    TEXT          NULL,
    template_type  ENUM('KANBAN','SCRUM','GANTT','CONTENT_CALENDER') NOT NULL DEFAULT 'KANBAN',
    visibility     ENUM('PUBLIC','PRIVATE') NOT NULL DEFAULT 'PRIVATE',
    status         ENUM('ACTIVE','ON_HOLD','COMPLETED','ARCHIEVED') NOT NULL DEFAULT 'ACTIVE', 
    
    start_date     DATE          NULL,
    end_date       DATE          NULL,
    
    created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at     DATETIME      DEFAULT NULL,

    CONSTRAINT pk_projects PRIMARY KEY (id),
    CONSTRAINT fk_projects_workspace  FOREIGN KEY (workspace_id) REFERENCES workspaces (id) ON DELETE CASCADE,
    CONSTRAINT fk_projects_users    FOREIGN KEY (user_id)   REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_projects_workspace   ON projects (workspace_id);
CREATE INDEX idx_projects_status      ON projects (workspace_id, status);
CREATE INDEX idx_projects_visibility  ON projects (workspace_id, visibility);
CREATE INDEX idx_projects_dates       ON projects (start_date, end_date);


-- =============================================================
-- 7. PROJECT_MEMBERS  (Users ↔ Projects with project-level role)
-- =============================================================
CREATE TABLE project_members (
    id             CHAR(36)    NOT NULL DEFAULT (UUID()),
    project_id     CHAR(36)    NOT NULL,
    user_id        CHAR(36)    NOT NULL,
    
    created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at     DATETIME      DEFAULT NULL,

    CONSTRAINT pk_project_members PRIMARY KEY (id),
    CONSTRAINT uq_project_members UNIQUE (project_id, user_id),
    CONSTRAINT fk_project_members_projects FOREIGN KEY (project_id)      REFERENCES projects (id) ON DELETE CASCADE,
    CONSTRAINT fk_project_members_user     FOREIGN KEY (user_id)         REFERENCES users (id)    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_project_members_project_id  ON project_members (project_id);
CREATE INDEX idx_project_members_user_id     ON project_members (user_id);


-- =============================================================
-- 7. SECTIONS  (Kanban columns inside a project)
-- =============================================================
CREATE TABLE sections (
    id             CHAR(36)     NOT NULL DEFAULT (UUID()),
    project_id     CHAR(36)     NOT NULL,
    name           VARCHAR(100) NOT NULL,
    display_order  SMALLINT     NOT NULL DEFAULT 1,

    created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at     DATETIME      DEFAULT NULL,

    CONSTRAINT pk_sections PRIMARY KEY (id),
    CONSTRAINT fk_sections_projects FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_sections_project ON sections (project_id, display_order);


-- *******************************DONE*****************************

-- =============================================================
-- 8. SPRINTS  (Agile sprint containers) needs more time to spend
-- =============================================================
CREATE TABLE sprints (
    id               CHAR(36)    NOT NULL DEFAULT (UUID()),
    project_id       CHAR(36)    NOT NULL,
    name             VARCHAR(150) NOT NULL,
    goal             TEXT        NULL,
    status           ENUM('planned','active','completed') NOT NULL DEFAULT 'planned',
    start_date       DATE        NOT NULL,
    end_date         DATE        NOT NULL,
    planned_points   SMALLINT    NOT NULL DEFAULT 0,
    completed_points SMALLINT    NOT NULL DEFAULT 0,
    created_at       DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_sprints PRIMARY KEY (id),
    CONSTRAINT fk_sprints_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_sprints_project  ON sprints (project_id);
CREATE INDEX idx_sprints_status   ON sprints (project_id, status);
CREATE INDEX idx_sprints_dates    ON sprints (start_date, end_date);


-- =============================================================
-- 9. SPRINT_DAILY_SNAPSHOTS
--    One row per sprint per day — powers burndown & burnup charts. needs more time to spend
--    Insert via nightly cron job or event trigger.
-- =============================================================
CREATE TABLE sprint_daily_snapshots (
    id                CHAR(36)  NOT NULL DEFAULT (UUID()),
    sprint_id         CHAR(36)  NOT NULL,
    snapshot_date     DATE      NOT NULL,
    remaining_points  SMALLINT  NOT NULL DEFAULT 0,  -- for burndown Y-axis
    completed_points  SMALLINT  NOT NULL DEFAULT 0,  -- for burnup Y-axis
    added_points      SMALLINT  NOT NULL DEFAULT 0,  -- scope creep tracking
    total_tasks       SMALLINT  NOT NULL DEFAULT 0,
    completed_tasks   SMALLINT  NOT NULL DEFAULT 0,

    CONSTRAINT pk_sprint_snapshots PRIMARY KEY (id),
    CONSTRAINT uq_sprint_snapshots UNIQUE (sprint_id, snapshot_date),
    CONSTRAINT fk_snapshots_sprint FOREIGN KEY (sprint_id) REFERENCES sprints (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_snapshots_sprint_date ON sprint_daily_snapshots (sprint_id, snapshot_date);


-- =============================================================
-- 10. TASKS depth
--     Core entity. Self-referencing FK for subtasks (max 3 levels).
-- =============================================================
CREATE TABLE tasks (
    id               CHAR(36)     NOT NULL DEFAULT (UUID()),
    project_id       CHAR(36)     NOT NULL,
    section_id       CHAR(36)     NULL,             -- NULL = backlog (no column)
    sprint_id        CHAR(36)     NULL,             -- NULL = not in a sprint
    parent_task_id   CHAR(36)     NULL,             -- NULL = root-level task
    created_by       CHAR(36)     NOT NULL,

    title            VARCHAR(500) NOT NULL,
    description_md   MEDIUMTEXT   NULL,
    task_type        ENUM('story','bug','task','epic','subtask') NOT NULL DEFAULT 'task',
    priority         ENUM('low','medium','high','urgent') NOT NULL DEFAULT 'medium',
    status           ENUM('todo','in_progress','in_review','done','cancelled') NOT NULL DEFAULT 'todo',

    story_points     TINYINT UNSIGNED NULL,         -- agile estimation
    subtask_level    TINYINT UNSIGNED NOT NULL DEFAULT 0,  -- 0=root, 1, 2, 3 max
    start_date       DATE         NULL,             -- Gantt bar start
    due_date         DATE         NULL,             -- Gantt bar end
    estimated_hours  SMALLINT UNSIGNED NULL,
    logged_hours     SMALLINT UNSIGNED NOT NULL DEFAULT 0,
    progress_pct     DECIMAL(5,2) NOT NULL DEFAULT 0.00,   -- 0.00–100.00

    is_archived      TINYINT(1)   NOT NULL DEFAULT 0,
    created_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_tasks PRIMARY KEY (id),
    CONSTRAINT chk_subtask_level CHECK (subtask_level <= 3),
    CONSTRAINT chk_progress     CHECK (progress_pct BETWEEN 0 AND 100),
    CONSTRAINT fk_tasks_project   FOREIGN KEY (project_id)     REFERENCES projects (id) ON DELETE CASCADE,
    CONSTRAINT fk_tasks_section   FOREIGN KEY (section_id)     REFERENCES sections (id) ON DELETE SET NULL,
    CONSTRAINT fk_tasks_sprint    FOREIGN KEY (sprint_id)      REFERENCES sprints (id)  ON DELETE SET NULL,
    CONSTRAINT fk_tasks_parent    FOREIGN KEY (parent_task_id) REFERENCES tasks (id)    ON DELETE CASCADE,
    CONSTRAINT fk_tasks_creator   FOREIGN KEY (created_by)     REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Core lookup indexes
CREATE INDEX idx_tasks_project         ON tasks (project_id);
CREATE INDEX idx_tasks_section         ON tasks (section_id);
CREATE INDEX idx_tasks_sprint          ON tasks (sprint_id);
CREATE INDEX idx_tasks_parent          ON tasks (parent_task_id);
CREATE INDEX idx_tasks_status          ON tasks (project_id, status);
CREATE INDEX idx_tasks_priority        ON tasks (project_id, priority);
-- Gantt chart: filter by date range
CREATE INDEX idx_tasks_gantt           ON tasks (project_id, start_date, due_date);
-- Burndown: count remaining by sprint + status
CREATE INDEX idx_tasks_burndown        ON tasks (sprint_id, status);
-- Workload: sum hours per assignee
CREATE INDEX idx_tasks_hours           ON tasks (project_id, estimated_hours, logged_hours);
CREATE INDEX idx_tasks_updated         ON tasks (project_id, updated_at);
CREATE INDEX idx_tasks_archived        ON tasks (project_id, is_archived);
-- Full-text search on title + description
CREATE FULLTEXT INDEX idx_tasks_fulltext ON tasks (title, description_md);


-- =============================================================
-- 11. TASK_ASSIGNEES  (Many-to-many: tasks ↔ users)
-- =============================================================
CREATE TABLE task_assignees (
    task_id      CHAR(36)  NOT NULL,
    user_id      CHAR(36)  NOT NULL,
    assigned_at  DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_task_assignees PRIMARY KEY (task_id, user_id),
    CONSTRAINT fk_ta_task FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE,
    CONSTRAINT fk_ta_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_ta_user ON task_assignees (user_id);          -- "tasks assigned to me"
CREATE INDEX idx_ta_task ON task_assignees (task_id);


-- =============================================================
-- 12. TASK_DEPENDENCIES needs improvement
-- =============================================================
CREATE TABLE task_dependencies (
    id                  CHAR(36)  NOT NULL DEFAULT (UUID()),
    blocking_task_id    CHAR(36)  NOT NULL,
    dependent_task_id   CHAR(36)  NOT NULL,
    dependency_type     ENUM('blocks','is_blocked_by','relates_to','duplicates') NOT NULL DEFAULT 'blocks',
    created_at          DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_task_deps PRIMARY KEY (id),
    CONSTRAINT uq_task_deps UNIQUE (blocking_task_id, dependent_task_id, dependency_type),
    CONSTRAINT chk_no_self_dep CHECK (blocking_task_id <> dependent_task_id),
    CONSTRAINT fk_dep_blocker   FOREIGN KEY (blocking_task_id)  REFERENCES tasks (id) ON DELETE CASCADE,
    CONSTRAINT fk_dep_dependent FOREIGN KEY (dependent_task_id) REFERENCES tasks (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_deps_blocking   ON task_dependencies (blocking_task_id);
CREATE INDEX idx_deps_dependent  ON task_dependencies (dependent_task_id);


-- =============================================================
-- 13. TASK_ATTACHMENTS
-- =============================================================
CREATE TABLE task_attachments (
    id              CHAR(36)     NOT NULL DEFAULT (UUID()),
    task_id         CHAR(36)     NOT NULL,
    uploaded_by     CHAR(36)     NOT NULL,
    file_name       VARCHAR(255) NOT NULL,
    file_url        VARCHAR(1000) NOT NULL,
    file_size_bytes INT UNSIGNED  NOT NULL,
    mime_type       VARCHAR(100) NOT NULL,
    uploaded_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_attachments PRIMARY KEY (id),
    CONSTRAINT chk_file_size CHECK (file_size_bytes <= 26214400),  -- 25 MB max
    CONSTRAINT fk_attach_task FOREIGN KEY (task_id)     REFERENCES tasks (id) ON DELETE CASCADE,
    CONSTRAINT fk_attach_user FOREIGN KEY (uploaded_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_attachments_task ON task_attachments (task_id);


-- =============================================================
-- 14. CUSTOM_FIELDS  (Project-level field definitions) skip
-- =============================================================
CREATE TABLE custom_fields (
    id           CHAR(36)    NOT NULL DEFAULT (UUID()),
    project_id   CHAR(36)    NOT NULL,
    name         VARCHAR(100) NOT NULL,
    field_type   ENUM('text','number','dropdown','currency','date','checkbox') NOT NULL,
    options_json JSON        NULL,                  -- valid for dropdown type only
    is_required  TINYINT(1)  NOT NULL DEFAULT 0,
    display_order SMALLINT   NOT NULL DEFAULT 0,
    created_at   DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_custom_fields PRIMARY KEY (id),
    CONSTRAINT uq_custom_fields_name UNIQUE (project_id, name),
    CONSTRAINT fk_cf_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_cf_project ON custom_fields (project_id);


-- =============================================================
-- 15. TASK_CUSTOM_FIELD_VALUES skip
-- =============================================================
CREATE TABLE task_custom_field_values (
    id              CHAR(36)    NOT NULL DEFAULT (UUID()),
    task_id         CHAR(36)    NOT NULL,
    custom_field_id CHAR(36)    NOT NULL,
    value           TEXT        NULL,               -- cast to correct type in app layer

    CONSTRAINT pk_tcfv PRIMARY KEY (id),
    CONSTRAINT uq_tcfv UNIQUE (task_id, custom_field_id),
    CONSTRAINT fk_tcfv_task  FOREIGN KEY (task_id)         REFERENCES tasks (id)         ON DELETE CASCADE,
    CONSTRAINT fk_tcfv_field FOREIGN KEY (custom_field_id) REFERENCES custom_fields (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_tcfv_task  ON task_custom_field_values (task_id);
CREATE INDEX idx_tcfv_field ON task_custom_field_values (custom_field_id);


-- =============================================================
-- 16. COMMENTS  (Markdown-based, on tasks)
-- =============================================================
CREATE TABLE comments (
    id            CHAR(36)    NOT NULL DEFAULT (UUID()),
    task_id       CHAR(36)    NOT NULL,
    user_id       CHAR(36)    NOT NULL,
    body_markdown MEDIUMTEXT  NOT NULL,

    created_at    DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT pk_comments PRIMARY KEY (id),
    CONSTRAINT fk_comments_task FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE,
    CONSTRAINT fk_comments_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_comments_task ON comments (task_id, created_at);
CREATE INDEX idx_comments_user ON comments (user_id);
CREATE FULLTEXT INDEX idx_comments_fulltext ON comments (body_markdown);


-- =============================================================
-- 17. COMMENT_MENTIONS  (@mentions inside comments)
-- =============================================================
CREATE TABLE comment_mentions (
    id                  CHAR(36)  NOT NULL DEFAULT (UUID()),
    comment_id          CHAR(36)  NOT NULL,
    mentioned_user_id   CHAR(36)  NOT NULL,

    CONSTRAINT pk_mentions PRIMARY KEY (id),
    CONSTRAINT uq_mentions UNIQUE (comment_id, mentioned_user_id),
    CONSTRAINT fk_mention_comment FOREIGN KEY (comment_id)        REFERENCES comments (id) ON DELETE CASCADE,
    CONSTRAINT fk_mention_user    FOREIGN KEY (mentioned_user_id) REFERENCES users (id)    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_mentions_user    ON comment_mentions (mentioned_user_id);
CREATE INDEX idx_mentions_comment ON comment_mentions (comment_id);


-- =============================================================
-- 18. ACTIVITY_LOGS  (Immutable audit trail on tasks)
--     old_value_json / new_value_json capture state diff.
-- =============================================================
CREATE TABLE activity_logs (
    id             CHAR(36)     NOT NULL DEFAULT (UUID()),
    task_id        CHAR(36)     NOT NULL,
    actor_id       CHAR(36)     NOT NULL,
    event_type     VARCHAR(60)  NOT NULL,   -- e.g. 'status_changed', 'assignee_added'
    old_value_json JSON         NULL,
    new_value_json JSON         NULL,
    occurred_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    CONSTRAINT pk_activity_logs PRIMARY KEY (id),
    CONSTRAINT fk_al_task  FOREIGN KEY (task_id)   REFERENCES tasks (id) ON DELETE CASCADE,
    CONSTRAINT fk_al_actor FOREIGN KEY (actor_id)  REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_al_task    ON activity_logs (task_id, occurred_at);
CREATE INDEX idx_al_actor   ON activity_logs (actor_id);
CREATE INDEX idx_al_event   ON activity_logs (event_type, occurred_at);


-- =============================================================
-- 19. NOTIFICATIONS
-- =============================================================
CREATE TABLE notifications (
    id            CHAR(36)    NOT NULL DEFAULT (UUID()),
    user_id       CHAR(36)    NOT NULL,                  -- recipient
    triggered_by  CHAR(36)    NULL,                      -- actor user (NULL = system)
    task_id       CHAR(36)    NULL,
    type          VARCHAR(80) NOT NULL,                  -- 'assigned','mentioned','status_changed',...
    channel       ENUM('inapp','email','slack') NOT NULL DEFAULT 'inapp',
    message       VARCHAR(500) NOT NULL,
    is_read       TINYINT(1)  NOT NULL DEFAULT 0,
    created_at    DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_notifications PRIMARY KEY (id),
    CONSTRAINT fk_notif_user    FOREIGN KEY (user_id)      REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_notif_task    FOREIGN KEY (task_id)      REFERENCES tasks (id) ON DELETE SET NULL,
    CONSTRAINT fk_notif_trigger FOREIGN KEY (triggered_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_notif_user_unread ON notifications (user_id, is_read, created_at);
CREATE INDEX idx_notif_task        ON notifications (task_id);
CREATE INDEX idx_notif_channel     ON notifications (channel, is_read);


SET FOREIGN_KEY_CHECKS = 1;

-- =============================================================
--  USEFUL QUERIES (Reference)
-- =============================================================

-- ** BURNDOWN CHART **
-- SELECT snapshot_date, remaining_points, completed_points
-- FROM sprint_daily_snapshots
-- WHERE sprint_id = ?
-- ORDER BY snapshot_date ASC;

-- ** GANTT CHART **
-- SELECT t.id, t.title, t.start_date, t.due_date, t.status, t.progress_pct,
--        GROUP_CONCAT(u.full_name) AS assignees
-- FROM tasks t
-- LEFT JOIN task_assignees ta ON ta.task_id = t.id
-- LEFT JOIN users u           ON u.id = ta.user_id
-- WHERE t.project_id = ?
--   AND t.start_date IS NOT NULL
--   AND t.due_date   IS NOT NULL
--   AND t.is_archived = 0
-- GROUP BY t.id
-- ORDER BY t.start_date ASC;

-- ** WORKLOAD / RESOURCE VIEW **
-- SELECT u.id, u.full_name, u.weekly_capacity_hours,
--        SUM(t.estimated_hours) AS total_assigned_hours,
--        ROUND(SUM(t.estimated_hours) / u.weekly_capacity_hours * 100, 1) AS load_pct
-- FROM users u
-- JOIN task_assignees ta ON ta.user_id = u.id
-- JOIN tasks t           ON t.id = ta.task_id
-- WHERE t.project_id = ?
--   AND t.status NOT IN ('done','cancelled')
-- GROUP BY u.id
-- HAVING total_assigned_hours > u.weekly_capacity_hours;  -- overloaded only

-- ** KANBAN BOARD **
-- SELECT s.name AS section, s.display_order,
--        t.id, t.title, t.priority, t.status, t.story_points
-- FROM sections s
-- LEFT JOIN tasks t ON t.section_id = s.id AND t.is_archived = 0
-- WHERE s.project_id = ?
-- ORDER BY s.display_order, t.created_at;
