"use strict";
/**
 * @file request.controller.ts
 * @description Controller tiếp nhận yêu cầu cho phân hệ Đơn từ & Phê duyệt quy trình
 * @module features/request/controller
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMyRequests = exports.reviewRequest = exports.getPendingRequests = exports.createRequest = void 0;
const requestService = __importStar(require("./request.service"));
const request_validation_1 = require("./request.validation");
const response_util_1 = require("../../utils/response.util");
const app_error_util_1 = require("../../utils/app-error.util");
const createRequest = async (req, res, next) => {
    try {
        const validation = (0, request_validation_1.validateCreateRequest)(req.body, req.file);
        if (!validation.isValid || !validation.sanitizedData) {
            throw new app_error_util_1.AppError(400, 'Dữ liệu đơn từ không hợp lệ', validation.errors);
        }
        const result = await requestService.createRequest(req.user.sub, validation.sanitizedData, req.file);
        (0, response_util_1.sendSuccess)(res, 201, 'Gửi đơn từ thành công', result);
    }
    catch (error) {
        next(error);
    }
};
exports.createRequest = createRequest;
const getPendingRequests = async (req, res, next) => {
    try {
        const result = await requestService.getPendingRequests(req.user, req.query);
        (0, response_util_1.sendSuccess)(res, 200, 'Lấy danh sách đơn chờ duyệt thành công', result);
    }
    catch (error) {
        next(error);
    }
};
exports.getPendingRequests = getPendingRequests;
const reviewRequest = async (req, res, next) => {
    try {
        const requestId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const validation = (0, request_validation_1.validateReviewRequest)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            throw new app_error_util_1.AppError(400, 'Dữ liệu phê duyệt không hợp lệ', validation.errors);
        }
        const result = await requestService.reviewRequest(requestId, req.user, validation.sanitizedData);
        (0, response_util_1.sendSuccess)(res, 200, 'Xử lý đơn từ thành công', result);
    }
    catch (error) {
        next(error);
    }
};
exports.reviewRequest = reviewRequest;
const getMyRequests = async (req, res, next) => {
    try {
        const result = await requestService.getMyRequests(req.user.sub);
        res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getMyRequests = getMyRequests;
