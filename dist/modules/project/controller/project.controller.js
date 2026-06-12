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
exports.ProjectController = void 0;
const project_service_1 = __importDefault(require("../service/project.service"));
const general_response_1 = require("../../../common/helpers/response/general-response");
class ProjectController {
    constructor() {
        this.projectService = new project_service_1.default();
        // ----------------------------------------
        // POST /projects
        // ----------------------------------------
        this.createProject = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const body = req.body;
                // testing only (remove later)
                req.user = req.user || {};
                req.user.id = 1;
                const project = yield this.projectService.createProject(Object.assign(Object.assign({}, body), { user_id: req.user.id }));
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: project,
                    message: "Project created successfully",
                    statusCode: 201,
                });
            }
            catch (error) {
                next(error);
            }
        });
    }
}
exports.ProjectController = ProjectController;
