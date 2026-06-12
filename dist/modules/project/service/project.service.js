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
const project_repository_1 = __importDefault(require("../repository/project.repository"));
const workspace_service_1 = __importDefault(require("../../workspace/service/workspace.service"));
const http_exception_1 = require("../../../common/helpers/response/http-exception");
class ProjectService {
    constructor() {
        this.projectRepo = new project_repository_1.default();
        this.workspaceService = new workspace_service_1.default();
    }
    // ----------------------------------------
    // create project
    // ----------------------------------------
    createProject(data) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!data.workspace_id || !data.name || !data.user_id) {
                throw new http_exception_1.BadRequestException("workspace_id, name, user_id required");
            }
            // 1. check workspace admin
            const isAdmin = yield this.workspaceService.isWorkspaceAdmin(data.workspace_id, data.user_id);
            if (!isAdmin) {
                throw new http_exception_1.UnauthorizedException("Only workspace admin can create project");
            }
            // 2. duplicate check
            const existing = yield this.projectRepo.findByName(data.workspace_id, data.name);
            if (existing) {
                throw new http_exception_1.ConflictException(`Project "${data.name}" already exists in this workspace`);
            }
            const connection = yield this.projectRepo.getConnection();
            try {
                yield connection.beginTransaction();
                // 3. create project
                const project = yield this.projectRepo.createProject({
                    workspace_id: data.workspace_id,
                    user_id: data.user_id,
                    name: data.name,
                    description: data.description,
                    template_type: data.template_type,
                    visibility: data.visibility,
                    start_date: data.start_date,
                    end_date: data.end_date,
                }, connection);
                // 4. add creator as member
                //later on add the role column in project members also. also pass role here
                yield this.projectRepo.addMember({
                    project_id: project.id,
                    user_id: data.user_id,
                    project_role: "ADMIN",
                }, connection);
                yield connection.commit();
                return project;
            }
            catch (error) {
                yield connection.rollback();
                throw error;
            }
            finally {
                connection.release();
            }
        });
    }
}
exports.default = ProjectService;
