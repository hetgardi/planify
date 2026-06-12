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
exports.SectionService = void 0;
const http_exception_1 = require("../../../common/helpers/response/http-exception");
const sections_repository_1 = require("../repository/sections.repository");
class SectionService {
    constructor() {
        this.sectionRepository = new sections_repository_1.SectionRepository();
    }
    createSection(sectionData) {
        return __awaiter(this, void 0, void 0, function* () {
            const existingSection = yield this.sectionRepository.findOneByName(sectionData.name);
            if (existingSection) {
                throw new http_exception_1.ConflictException('A section with this name already exists');
            }
            return yield this.sectionRepository.create(sectionData);
        });
    }
    showSection(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const section = yield this.sectionRepository.findById(id);
            if (!section) {
                throw new http_exception_1.ConflictException('Section not found');
            }
            return section;
        });
    }
    getSectionsByProjectId(projectId) {
        return __awaiter(this, void 0, void 0, function* () {
            const sections = yield this.sectionRepository.findByProjectId(projectId);
            if (!sections || sections.length === 0) {
                throw new http_exception_1.ConflictException('No sections found for this project');
            }
            return sections;
        });
    }
    updateSection(id, sectionData) {
        return __awaiter(this, void 0, void 0, function* () {
            // const name = sectionData.name || (await this.sectionRepository.findById(id)).name;
            // const existingSection = await this.sectionRepository.findOneByName(name);
            // if (existingSection && existingSection.id !== id) {
            //     throw new ConflictException('A section with this name already exists');
            // }
            const section = yield this.sectionRepository.findById(id);
            if (!section) {
                throw new http_exception_1.ConflictException('Section not found');
            }
            if (sectionData.name === section.name && sectionData.display_order === section.display_order && sectionData.color === section.color) {
                throw new http_exception_1.ConflictException('No changes detected');
            }
            console.log("section data name is", sectionData.name, "section name is", section.name);
            console.log(sectionData.name === section.name);
            if (sectionData.name) {
                const existingSection = yield this.sectionRepository.findOneByName(sectionData.name);
                if (existingSection) {
                    throw new http_exception_1.ConflictException('A section with this name already exists');
                }
            }
            return yield this.sectionRepository.update(id, sectionData);
        });
    }
    deleteSection(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const section = yield this.sectionRepository.findById(id);
            if (!section) {
                throw new http_exception_1.ConflictException('Section not found');
            }
            yield this.sectionRepository.delete(id);
        });
    }
}
exports.SectionService = SectionService;
