"use strict";
/**
 * @file auth.controller.ts
 * @description Controller tiếp nhận và điều phối HTTP Request cho phân hệ Xác thực (Auth)
 * @module features/auth/controller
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
exports.getMe = exports.changePassword = exports.resetPassword = exports.forgotPassword = exports.logout = exports.login = void 0;
const authService = __importStar(require("./auth.service"));
const auth_validation_1 = require("./auth.validation");
const response_util_1 = require("../../utils/response.util");
const login = async (req, res, next) => {
    try {
        const validation = (0, auth_validation_1.validateLoginInput)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            res.status(400).json({
                success: false,
                message: 'Dữ liệu đăng nhập không hợp lệ.',
                errors: validation.errors,
            });
            return;
        }
        const result = await authService.login(validation.sanitizedData);
        (0, response_util_1.sendSuccess)(res, 200, 'Đăng nhập thành công.', result);
    }
    catch (error) {
        next(error);
    }
};
exports.login = login;
const logout = async (req, res, next) => {
    try {
        const maNV = req.user?.sub;
        if (!maNV) {
            res.status(401).json({
                success: false,
                message: 'Phiên đăng nhập không hợp lệ.',
            });
            return;
        }
        await authService.logout(maNV);
        (0, response_util_1.sendSuccess)(res, 200, 'Đăng xuất thành công.');
    }
    catch (error) {
        next(error);
    }
};
exports.logout = logout;
const forgotPassword = async (req, res, next) => {
    try {
        const validation = (0, auth_validation_1.validateForgotPasswordInput)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            res.status(400).json({
                success: false,
                message: 'Email không hợp lệ.',
                errors: validation.errors,
            });
            return;
        }
        await authService.forgotPassword(validation.sanitizedData.email);
        (0, response_util_1.sendSuccess)(res, 200, 'Nếu email tồn tại, hướng dẫn đặt lại mật khẩu đã được gửi.');
    }
    catch (error) {
        next(error);
    }
};
exports.forgotPassword = forgotPassword;
const resetPassword = async (req, res, next) => {
    try {
        const validation = (0, auth_validation_1.validateResetPasswordInput)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            res.status(400).json({
                success: false,
                message: 'Dữ liệu đặt lại mật khẩu không hợp lệ.',
                errors: validation.errors,
            });
            return;
        }
        await authService.resetPassword(validation.sanitizedData);
        (0, response_util_1.sendSuccess)(res, 200, 'Đặt lại mật khẩu thành công.');
    }
    catch (error) {
        next(error);
    }
};
exports.resetPassword = resetPassword;
const changePassword = async (req, res, next) => {
    try {
        const userId = req.user?.sub;
        if (!userId) {
            res.status(401).json({
                success: false,
                message: 'Phiên đăng nhập không hợp lệ.',
            });
            return;
        }
        const validation = (0, auth_validation_1.validateChangePasswordInput)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            res.status(400).json({
                success: false,
                message: 'Dữ liệu đổi mật khẩu không hợp lệ.',
                errors: validation.errors,
            });
            return;
        }
        await authService.changePassword(userId, validation.sanitizedData);
        (0, response_util_1.sendSuccess)(res, 200, 'Đổi mật khẩu thành công.');
    }
    catch (error) {
        next(error);
    }
};
exports.changePassword = changePassword;
const getMe = async (req, res, next) => {
    try {
        const userId = req.user?.sub;
        if (!userId) {
            res.status(401).json({
                success: false,
                message: 'Phiên đăng nhập không hợp lệ.',
            });
            return;
        }
        const userProfile = await authService.getMe(userId);
        (0, response_util_1.sendSuccess)(res, 200, 'Lấy thông tin phiên làm việc thành công.', userProfile);
    }
    catch (error) {
        next(error);
    }
};
exports.getMe = getMe;
