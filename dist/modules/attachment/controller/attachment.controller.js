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
exports.AttachmentController = void 0;
const catch_async_1 = require("../../../common/helpers/catch-async");
const general_response_1 = require("../../../common/helpers/response/general-response");
const http_constants_1 = require("../../../common/constants/http.constants");
const http_exception_1 = require("../../../common/helpers/response/http-exception");
const attachment_service_1 = require("../services/attachment.service");
class AttachmentController {
    constructor() {
        this.attachmentService = new attachment_service_1.AttachmentService();
        this.create = (0, catch_async_1.catchAsync)((req, res) => __awaiter(this, void 0, void 0, function* () {
            const user = req.user;
            const taskId = Number(req.body.taskId);
            if (!user || !taskId || user.id === undefined) {
                throw new http_exception_1.BadRequestException("User authentication and taskId are required");
            }
            const attachment = yield this.attachmentService.create(taskId, user.id, req.file);
            (0, general_response_1.generalResponse)({
                req,
                res,
                message: 'Attachment uploaded',
                statusCode: http_constants_1.HttpStatus.CREATED,
                data: attachment
            });
        }));
    }
}
exports.AttachmentController = AttachmentController;
