"use strict";
// Controller layer — only responsibility is handling HTTP.
// Read request → call service → send response.
// Zero business logic lives here.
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
exports.WorkspaceController = void 0;
const workspace_service_1 = __importDefault(require("../service/workspace.service"));
const general_response_1 = require("../../../common/helpers/response/general-response");
const http_exception_1 = require("../../../common/helpers/response/http-exception");
class WorkspaceController {
    constructor() {
        // ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
        // Fix Anyone can create workspace and user become owner of workspace and roles and permission will be set after role added to workspace
        // POST /workspace
        // Body: { name: string }
        // Auth middleware must run before this — req.user.id must exist
        // ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
        this.createWorkspace = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const body = req.body;
                // for testing purpose only
                req.user = req.user || {};
                req.user.id = 2;
                // remove above three line after authentication is implemented
                const workspace = yield this.workspaceService.createWorkspace({
                    user_id: req.user.id,
                    name: body.name,
                    description: body.description,
                    plan_id: body.plan_id || 1,
                });
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: workspace,
                    message: "Workspace created successfully",
                    statusCode: 201,
                });
            }
            catch (error) {
                next(error);
            }
        });
        //------------------------------------------------------------------
        // get all workspace only for superadmin
        // GET /workspace/all
        //------------------------------------------------------------------
        this.getAllWorkspace = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                // for testing purpose only
                req.user = req.user || {};
                req.user.id = 2;
                req.user.role = "USER";
                // remove above three line after authentication is implemented
                if (req.user.role !== "SUPERADMIN") {
                    throw new http_exception_1.UnauthorizedException("Unauthorized");
                }
                const workspace = yield this.workspaceService.getAllWorkspace();
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: workspace,
                    message: "Workspaces fetched successfully",
                    statusCode: 200,
                });
            }
            catch (error) {
                next(error);
            }
        });
        //------------------------------------------------------------------
        // get workspace by user id only for user
        // GET /workspace/
        //------------------------------------------------------------------
        this.getMyWorkspace = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                req.user = req.user || {};
                const user_id = req.user.id || 2;
                if (!user_id) {
                    throw new http_exception_1.UnauthorizedException("Unauthorized");
                }
                const workspace = yield this.workspaceService.getWorkspaceByUserId(user_id);
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: workspace,
                    message: "Workspaces fetched successfully",
                    statusCode: 200,
                });
            }
            catch (error) {
                next(error);
            }
        });
        //------------------------------------------------------------------
        // fix only mebers of workspace can access this workspace
        // get workspace by workspace id
        // GET /workspace/:id
        //------------------------------------------------------------------
        this.getWorkspaceById = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                // for testing purpose only
                req.user = req.user || {};
                req.user.id = 2;
                req.user.role = "USER";
                // remove above three line after authentication is implemented
                const workspaceId = parseInt(req.params.id, 10);
                if (isNaN(workspaceId)) {
                    return next(new http_exception_1.BadRequestException("Invalid workspace ID format"));
                }
                const isMember = yield this.workspaceService.isMemberOfWorkspace(req.user.id, workspaceId);
                if (!isMember) {
                    throw new http_exception_1.UnauthorizedException("You are not authorized to access this workspace");
                }
                const workspace = yield this.workspaceService.getWorkspaceById(workspaceId);
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: workspace,
                    message: "Workspace fetched successfully",
                    statusCode: 200,
                });
            }
            catch (error) {
                next(error); // Sends the NotFoundException to your global error handler
            }
        });
        //------------------------------------------------------------------
        // Fixed with new permission
        // update workspace (only superadmin and who has workspace.update permission)
        // PUT /workspace/:id
        //------------------------------------------------------------------
        this.updateWorkspace = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                // Will verify req.user.id has ADMIN role in this workspace_member
                req.user = req.user || {};
                req.user.id = 2;
                req.user.role = "SUPERADMIN";
                // remove above two lines after authentication is implemented
                const workspaceId = parseInt(req.params.id, 10);
                if (isNaN(workspaceId)) {
                    return next(new http_exception_1.BadRequestException("Invalid workspace ID format"));
                }
                // only superadmin and workspace admin can update workspace
                if (req.user.role !== "SUPERADMIN") {
                    {
                        const hasPermission = yield this.workspaceService.hasPermission(req.user.id, workspaceId, "workspace.update");
                        if (!hasPermission) {
                            throw new http_exception_1.UnauthorizedException("You are not authorized to update this workspace");
                        }
                    }
                }
                const workspace = yield this.workspaceService.updateWorkspace(workspaceId, req.body);
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: workspace,
                    message: "Workspace updated successfully",
                    statusCode: 200,
                });
            }
            catch (error) {
                next(error);
            }
        });
        //------------------------------------------------------------------
        // Fixed with new permission
        // delete workspace (only superadmin and workspace admin)
        // DELETE /workspace/:id
        //------------------------------------------------------------------
        this.deleteWorkspace = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                req.user = req.user || {};
                req.user.id = 2;
                req.user.role = "USER";
                // remove above two lines after authentication is implemented
                // Soft delete — sets deleted_at, only ADMIN can do this
                const workspaceId = parseInt(req.params.id, 10);
                if (isNaN(workspaceId)) {
                    return next(new http_exception_1.BadRequestException("Invalid workspace ID format"));
                }
                // only superadmin and permission have access to delete workspace
                if (req.user.role !== "SUPERADMIN") {
                    {
                        const hasPermission = yield this.workspaceService.hasPermission(req.user.id, workspaceId, "workspace.delete");
                        if (!hasPermission) {
                            throw new http_exception_1.UnauthorizedException("You are not authorized to delete this workspace");
                        }
                    }
                }
                const workspace = yield this.workspaceService.deleteWorkspace(workspaceId);
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: workspace,
                    message: "Workspace deleted successfully",
                    statusCode: 200,
                });
            }
            catch (error) {
                next(error);
            }
        });
        //--------------------------------------
        // invite a user to workspace
        // POST /workspace/:id/invite
        // Body: { email: string }
        // Auth middleware must run before this — req.user.id must exist
        // ------------------------------------------------------------------
        this.inviteToWorkspace = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                // for testing only
                req.user = req.user || {};
                req.user.id = 1;
                req.user.role = "USER";
                // remove above two lines after authentication is implemented
                const workspaceId = parseInt(req.params.id, 10);
                if (isNaN(workspaceId)) {
                    return next(new http_exception_1.BadRequestException("Invalid workspace ID format"));
                }
                // only superadmin and workspace admin can invite to workspace
                if (req.user.role !== "SUPERADMIN") {
                    {
                        const isAdmin = yield this.workspaceService.isWorkspaceAdmin(workspaceId, req.user.id);
                        if (!isAdmin) {
                            throw new http_exception_1.UnauthorizedException("You are not an admin of this workspace");
                        }
                    }
                }
                const workspace = yield this.workspaceService.inviteToWorkspace(workspaceId, req.body, req.user.id);
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: workspace,
                    message: "User invited successfully",
                    statusCode: 200,
                });
            }
            catch (error) {
                next(error);
            }
        });
        //------------------------------------------------------------------
        // get pending req of user who is logged in
        // GET /workspace/invitations/pending
        // ------------------------------------------------------------------
        this.getPendingInvitations = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                // for testing only
                req.user = req.user || {};
                req.user.id = 2;
                req.user.role = "USER";
                // remove above lines after authentication is implemented
                const userId = req.user.id;
                const invitations = yield this.workspaceService.getPendingInvitationsForUser(userId);
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: invitations,
                    message: "Pending invitations fetched successfully",
                    statusCode: 200,
                });
            }
            catch (error) {
                next(error);
            }
        });
        //--------------------------------------------------
        // GET//:id/invitations
        //-------------------------------------------------
        this.getWorkspaceInvitations = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                // for testing only
                req.user = req.user || {};
                req.user.id = 4;
                req.user.role = "SUPERADMIN";
                // remove above two lines after authentication is implemented
                const workspaceId = parseInt(req.params.id, 10);
                if (isNaN(workspaceId)) {
                    return next(new http_exception_1.BadRequestException("Invalid workspace ID format"));
                }
                // only superadmin and workspace admin can get workspace invitations
                if (req.user.role !== "SUPERADMIN") {
                    {
                        const isAdmin = yield this.workspaceService.isWorkspaceAdmin(workspaceId, req.user.id);
                        if (!isAdmin) {
                            throw new http_exception_1.UnauthorizedException("You are not an admin of this workspace");
                        }
                    }
                }
                const invitations = yield this.workspaceService.getWorkspaceInvitations(workspaceId);
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: invitations,
                    message: "Workspace invitations fetched successfully",
                    statusCode: 200,
                });
            }
            catch (error) {
                next(error);
            }
        });
        //--------------------------------------------
        // accept invitation
        // POST /workspace/invitations/:invitationId/accept
        //--------------------------------------------
        this.acceptInvitation = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                // for testing only
                req.user = req.user || {};
                req.user.id = 1;
                req.user.role = "USER";
                // remove above two lines after authentication is implemented
                const invitationId = parseInt(req.params.invitationId, 10);
                if (isNaN(invitationId)) {
                    return next(new http_exception_1.BadRequestException("Invalid invitation ID format"));
                }
                const workspace = yield this.workspaceService.acceptInvitation(invitationId, req.user.id);
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: workspace,
                    message: "Invitation accepted successfully",
                    statusCode: 200,
                });
            }
            catch (error) {
                next(error);
            }
        });
        //------------------------------------
        // decline invitation
        // POST /workspace/invitations/:invitationId/decline
        //------------------------------------
        this.declineInvitation = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                // for testing only
                req.user = req.user || {};
                req.user.id = 6;
                req.user.role = "USER";
                // remove above two lines after authentication is implemented
                const invitationId = parseInt(req.params.invitationId, 10);
                if (isNaN(invitationId)) {
                    return next(new http_exception_1.BadRequestException("Invalid invitation ID format"));
                }
                const workspace = yield this.workspaceService.rejectInvitation(invitationId, req.user.id);
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: workspace,
                    message: "Invitation declined successfully",
                    statusCode: 200,
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.workspaceService = new workspace_service_1.default();
    }
}
exports.WorkspaceController = WorkspaceController;
