"use strict";
// Service layer — owns all business logic.
// It decides WHAT to do. The repository decides HOW to query.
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
const http_exception_1 = require("../../../common/helpers/response/http-exception");
const workspace_repository_1 = __importDefault(require("../repository/workspace.repository"));
const slug_1 = __importDefault(require("slug"));
const socket_manager_1 = require("../../../common/socket/socket.manager");
class WorkspaceService {
    constructor() {
        this.workspaceRepo = new workspace_repository_1.default();
    }
    // ------------------------------------------------------------------
    // Create a workspace and immediately make the creator its ADMIN.
    // ------------------------------------------------------------------
    createWorkspace(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const slug = (0, slug_1.default)(data.name);
            const existing = yield this.workspaceRepo.findBySlug(slug);
            if (existing) {
                throw new http_exception_1.ConflictException(`Workspace name "${data.name}" is already taken. Please choose a different name.`);
            }
            const connection = yield this.workspaceRepo.getConnection();
            try {
                yield connection.beginTransaction();
                // 1. create workspace
                const workspace = yield this.workspaceRepo.create({
                    user_id: data.user_id,
                    name: data.name,
                    slug: slug,
                    plan_id: data.plan_id || 1,
                    description: data.description,
                }, connection);
                // 2. get scope id
                const scopeId = (yield this.workspaceRepo.getScopeIdByName("WORKSPACE", connection));
                // 3. insert default roles for workspace admin member viewer
                const defaultRoles = ["Owner", "Admin", "Member", "Viewer"];
                const roleIds = {};
                // insert roles in roles table
                for (const role of defaultRoles) {
                    const roleId = yield this.workspaceRepo.insertRole({
                        workspaceId: workspace.id,
                        name: role,
                        scopeId: scopeId,
                    }, connection);
                    roleIds[role] = roleId;
                }
                // insert permissions in role_permissions table for owner role
                const allPerms = yield this.workspaceRepo.getAllPermissions();
                const rolePermissions = allPerms.map((perm) => [
                    roleIds["Owner"],
                    perm.id,
                ]);
                // insert permissions in role_permissions table for owner role
                yield this.workspaceRepo.insertRolePermissions(rolePermissions, connection);
                // insert workspace member for owner
                yield this.workspaceRepo.addMember({
                    workspace_id: workspace.id,
                    user_id: data.user_id,
                    role_id: roleIds["Owner"],
                }, connection);
                yield connection.commit();
                return workspace;
            }
            catch (error) {
                yield connection.rollback();
                if (error.code === "ER_DUP_ENTRY" &&
                    error.message.includes("slug")) {
                    throw new http_exception_1.ConflictException("Workspace with this name already exists");
                }
                throw error;
            }
            finally {
                connection.release();
            }
        });
    }
    // ------------------------------------------------------------------
    // get all workspaces
    // ------------------------------------------------------------------
    getAllWorkspace() {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const workspace = yield this.workspaceRepo.findAll();
                return workspace;
            }
            catch (error) {
                throw error;
            }
        });
    }
    //----------------------------------------
    // check user is member of workspace or not
    //----------------------------------------
    isMemberOfWorkspace(userId, workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const member = yield this.workspaceRepo.findWorkspaceByUserId(userId);
                // console.log(member);
                if (member.filter((member) => member.id === workspaceId).length > 0) {
                    return true;
                }
                return false;
            }
            catch (error) {
                throw error;
            }
        });
    }
    //----------------------------------------
    // get workspace by user id
    //----------------------------------------
    getWorkspaceByUserId(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const workspace = yield this.workspaceRepo.findWorkspaceByUserId(id);
                if (!workspace) {
                    throw new http_exception_1.NotFoundException(`Workspace not found with id ${id}`);
                }
                return workspace;
            }
            catch (error) {
                throw error;
            }
        });
    }
    // ------------------------------------------------------------------
    // get workspace by id
    // ------------------------------------------------------------------
    getWorkspaceById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const workspace = yield this.workspaceRepo.findById(id);
                if (!workspace) {
                    throw new http_exception_1.NotFoundException(`Workspace not found with id ${id}`);
                }
                return workspace;
            }
            catch (error) {
                throw error;
            }
        });
    }
    // ------------------------------------------------------------------
    // update workspace
    // ------------------------------------------------------------------
    updateWorkspace(id, data) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const slug = (0, slug_1.default)(data.name);
                const existingSlug = yield this.workspaceRepo.findById(id);
                if ((existingSlug === null || existingSlug === void 0 ? void 0 : existingSlug.slug) !== slug) {
                    const existing = yield this.workspaceRepo.findBySlug(slug);
                    if (existing) {
                        throw new http_exception_1.ConflictException(`Workspace name "${data.name}" is already taken. Please choose a different name.`);
                    }
                }
                const updatePayload = {
                    name: data.name,
                    slug: slug,
                    plan_id: data.plan_id,
                    description: data.description,
                };
                const workspace = yield this.workspaceRepo.update(id, updatePayload);
                if (!workspace) {
                    throw new http_exception_1.NotFoundException(`Workspace not found with id ${id}`);
                }
                return workspace;
            }
            catch (error) {
                throw error;
            }
        });
    }
    //----------------------------------
    // delete workspace
    //----------------------------------
    deleteWorkspace(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const workspace = yield this.workspaceRepo.findById(id);
                if (!workspace) {
                    throw new http_exception_1.NotFoundException(`Workspace not found with id ${id}`);
                }
                const deletedWorkspace = yield this.workspaceRepo.update(id, {
                    name: workspace.name,
                    slug: workspace.slug,
                    plan_id: workspace.plan_id,
                    description: workspace.description,
                    deleted_at: new Date(),
                });
                return deletedWorkspace;
            }
            catch (error) {
                throw error;
            }
        });
    }
    //---------------------------------------
    // check user is admin of workspace or not
    //--------------------------------------
    isWorkspaceAdmin(workspaceId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const workspace = yield this.workspaceRepo.findById(workspaceId);
                if (!workspace) {
                    throw new http_exception_1.NotFoundException(`Workspace not found with id ${workspaceId}`);
                }
                const workspaceMember = yield this.workspaceRepo.findWorkspaceMember(workspaceId, userId);
                if (!workspaceMember) {
                    throw new http_exception_1.NotFoundException(`User is not a member of this workspace`);
                }
                return workspaceMember.role === "ADMIN";
            }
            catch (error) {
                throw error;
            }
        });
    }
    //-----------------------
    //invite user to workspace
    //-----------------------
    inviteToWorkspace(workspaceId, data, invited_by) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                //current user id is coming from the auth middleware is used for invited_by
                const workspace = yield this.workspaceRepo.findById(workspaceId);
                if (!workspace) {
                    throw new http_exception_1.NotFoundException(`Workspace not found with id ${workspaceId}`);
                }
                const workspaceMember = yield this.workspaceRepo.findWorkspaceMemberByEmail(workspaceId, data.email);
                if (workspaceMember) {
                    throw new http_exception_1.ConflictException(`User already a member of workspace`);
                }
                const inviteRequests = yield this.workspaceRepo.findWorkspaceRequest(workspaceId, data.email);
                if (inviteRequests.length > 0) {
                    throw new http_exception_1.ConflictException(`User already invited to this workspace`);
                }
                const invitedWorkspace = yield this.workspaceRepo.inviteToWorkspace(workspaceId, data.email, invited_by);
                const targetUser = yield this.workspaceRepo.findUserByEmail(data.email);
                if (targetUser && targetUser.id) {
                    socket_manager_1.SocketManager.sendNotification(targetUser.id, "new_invitation", {
                        message: `You have been invited to join the workspace: "${workspace.name}"`,
                        invitationId: invitedWorkspace.id,
                        workspaceId: invitedWorkspace.workspace_id,
                        invitedBy: invitedWorkspace.invited_by,
                    });
                }
                return invitedWorkspace;
            }
            catch (error) {
                throw error;
            }
        });
    }
    //--------------------------------
    //get pending invitations of logged in user
    //--------------------------------
    getPendingInvitationsForUser(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const pendingInvitations = yield this.workspaceRepo.getPendingInvitations(userId);
                return pendingInvitations || [];
            }
            catch (error) {
                throw error;
            }
        });
    }
    //------------------------------------------------
    // get all invitation of workspace
    //--------------------------------------------
    getWorkspaceInvitations(workspaceId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const invitations = yield this.workspaceRepo.getWorkspaceInvitations(workspaceId);
                return invitations || [];
            }
            catch (error) {
                throw error;
            }
        });
    }
    //------------------------------------------------------------
    // Accept invitation: Adds user to workspace_members and updates invitation status
    //------------------------------------------------------------
    acceptInvitation(invitationId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const invitation = yield this.workspaceRepo.getInvitationById(invitationId);
                if (!invitation) {
                    throw new http_exception_1.NotFoundException(`Invitation not found with id ${invitationId}`);
                }
                if (invitation.status !== "PENDING") {
                    throw new http_exception_1.BadRequestException(`This invitation has already been ${(_a = invitation.status) === null || _a === void 0 ? void 0 : _a.toLowerCase()}`);
                }
                const workspace = yield this.workspaceRepo.findById(invitation.workspace_id);
                if (!workspace) {
                    throw new http_exception_1.NotFoundException(`Workspace not found with id ${invitation.workspace_id}`);
                }
                const existingMember = yield this.workspaceRepo.findWorkspaceMember(invitation.workspace_id, userId);
                if (existingMember) {
                    throw new http_exception_1.ConflictException(`User is already a member of workspace with id ${invitation.workspace_id}`);
                }
                const connection = yield this.workspaceRepo.getConnection();
                try {
                    yield connection.beginTransaction();
                    const acceptedInvitation = yield this.workspaceRepo.acceptInvitation(invitationId, connection);
                    yield this.workspaceRepo.addMember({
                        workspace_id: invitation.workspace_id,
                        user_id: userId,
                        role_id: 2,
                    }, connection);
                    yield connection.commit();
                    return acceptedInvitation;
                }
                catch (error) {
                    yield connection.rollback();
                    throw error;
                }
                finally {
                    connection.release();
                }
            }
            catch (error) {
                throw error;
            }
        });
    }
    //------------------------------------------------------------
    // reject invitation
    //------------------------------------------------------------
    rejectInvitation(invitationId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const invitation = yield this.workspaceRepo.getInvitationById(invitationId);
                if (!invitation) {
                    throw new http_exception_1.NotFoundException(`Invitation not found with id ${invitationId}`);
                }
                if (invitation.status !== "PENDING") {
                    throw new http_exception_1.BadRequestException(`This invitation has already been ${(_a = invitation.status) === null || _a === void 0 ? void 0 : _a.toLowerCase()}`);
                }
                const workspace = yield this.workspaceRepo.findById(invitation.workspace_id);
                if (!workspace) {
                    throw new http_exception_1.NotFoundException(`Workspace not found with id ${invitation.workspace_id}`);
                }
                const existingMember = yield this.workspaceRepo.findWorkspaceMember(invitation.workspace_id, userId);
                if (existingMember) {
                    throw new http_exception_1.ConflictException(`User is already a member of workspace with id ${invitation.workspace_id}`);
                }
                const connection = yield this.workspaceRepo.getConnection();
                try {
                    yield connection.beginTransaction();
                    const rejectedInvitation = yield this.workspaceRepo.rejectInvitation(invitationId, connection);
                    yield connection.commit();
                    return rejectedInvitation;
                }
                catch (error) {
                    yield connection.rollback();
                    throw error;
                }
                finally {
                    connection.release();
                }
            }
            catch (error) {
                throw error;
            }
        });
    }
    //-----------------------------------------
    // has permission
    //-----------------------------------------
    hasPermission(userId, workspaceId, permission, projectId) {
        return __awaiter(this, void 0, void 0, function* () {
            // always check workspace permissions
            const workspacePerms = yield this.workspaceRepo.getWorkspacePermissions(userId, workspaceId);
            if (workspacePerms.includes(permission))
                return true;
            // if projectId provided, also check project-level permissions
            if (projectId) {
                const projectPerms = yield this.workspaceRepo.getProjectPermissions(userId, projectId);
                if (projectPerms.includes(permission))
                    return true;
            }
            return false;
        });
    }
}
exports.default = WorkspaceService;
