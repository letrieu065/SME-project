"use strict";
/**
 * @file user.controller.ts
 * @description Controller tiếp nhận yêu cầu cho phân hệ Quản trị tài khoản
 * @module features/user/controller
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
exports.resetPasswordByAdmin = exports.updateUserStatus = exports.getAllUsers = void 0;
const userService = __importStar(require("./user.service"));
const user_validation_1 = require("./user.validation");
const response_util_1 = require("../../utils/response.util");
const app_error_util_1 = require("../../utils/app-error.util");
const getAllUsers = async (req, res, next) => {
    try {
        const users = await userService.getAllUsers(req.query);
        (0, response_util_1.sendSuccess)(res, 200, 'Lấy danh sách tài khoản thành công', users);
    }
    catch (error) {
        next(error);
    }
};
exports.getAllUsers = getAllUsers;
const updateUserStatus = async (req, res, next) => {
    try {
        const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const validation = (0, user_validation_1.validateUpdateUserStatus)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            throw new app_error_util_1.AppError(400, 'Dữ liệu cập nhật trạng thái không hợp lệ', validation.errors);
        }
        const updatedUser = await userService.updateUserStatus(userId, validation.sanitizedData.status, req.user);
        (0, response_util_1.sendSuccess)(res, 200, 'Cập nhật trạng thái tài khoản thành công', updatedUser);
    }
    catch (error) {
        next(error);
    }
};
exports.updateUserStatus = updateUserStatus;
const resetPasswordByAdmin = async (req, res, next) => {
    try {
        const userId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const result = await userService.resetPasswordByAdmin(userId, req.user);
        (0, response_util_1.sendSuccess)(res, 200, result.message, result);
    }
    catch (error) {
        next(error);
    }
};
exports.resetPasswordByAdmin = resetPasswordByAdmin;
