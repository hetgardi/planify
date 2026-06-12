"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SectionValidation = void 0;
const joi_1 = __importDefault(require("joi"));
class SectionValidation {
}
exports.SectionValidation = SectionValidation;
SectionValidation.createSection = joi_1.default.object({
    project_id: joi_1.default.number()
        .integer()
        .positive()
        .required(),
    workspace_id: joi_1.default.number()
        .integer()
        .positive()
        .required(),
    name: joi_1.default.string()
        .trim()
        .max(100)
        .required(),
    display_order: joi_1.default.number()
        .integer()
        .positive()
        .optional(),
    color: joi_1.default.string()
        .trim()
        .max(7)
        .optional()
});
SectionValidation.updateSection = joi_1.default.object({
    name: joi_1.default.string()
        .trim()
        .max(100)
        .optional(),
    display_order: joi_1.default.number()
        .integer()
        .positive()
        .optional(),
    color: joi_1.default.string()
        .trim()
        .max(7)
        .optional()
});
