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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SectionController = void 0;
const general_response_1 = require("../../../common/helpers/response/general-response");
const http_exception_1 = require("../../../common/helpers/response/http-exception");
const sections_services_1 = require("../service/sections.services");
class SectionController {
    constructor() {
        this.sectionService = new sections_services_1.SectionService();
        this.createSection = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const body = req.body;
            const user = req.user;
            try {
                const section = yield this.sectionService.createSection(body);
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: section,
                    message: "Section created successfully",
                    statusCode: 201
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.getSectionById = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const sectionId = Number(req.params.id);
            if (!sectionId) {
                throw new http_exception_1.BadRequestException("Invalid section ID");
            }
            // console.log("section id get",sectionId);
            try {
                const section = yield this.sectionService.showSection(sectionId);
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: section,
                    message: "Section fetched successfully",
                    statusCode: 200
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.getSectionsByProjectId = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const projectId = Number(req.params.projectId);
            if (!projectId) {
                throw new http_exception_1.BadRequestException("Invalid project ID");
            }
            // console.log("project id is", projectId);
            try {
                const sections = yield this.sectionService.getSectionsByProjectId(projectId);
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: sections,
                    message: "Sections fetched successfully",
                    statusCode: 200
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.updateSection = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const sectionId = Number(req.params.id);
            const body = req.body;
            if (!sectionId) {
                throw new http_exception_1.BadRequestException("Invalid section ID");
            }
            try {
                const updatedSection = yield this.sectionService.updateSection(sectionId, body);
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: updatedSection,
                    message: "Section updated successfully",
                    statusCode: 200
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.deleteSection = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const sectionId = Number(req.params.id);
            if (!sectionId) {
                throw new http_exception_1.BadRequestException("Invalid section ID");
            }
            try {
                yield this.sectionService.deleteSection(sectionId);
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: null,
                    message: "Section deleted successfully",
                    statusCode: 200
                });
            }
            catch (error) {
                next(error);
            }
        });
    }
}
exports.SectionController = SectionController;
