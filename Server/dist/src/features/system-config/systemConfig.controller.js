"use strict";
/**
 * @file systemConfig.controller.ts
 * @description Controller tiếp nhận yêu cầu cho phân hệ Cấu hình hệ thống
 * @module features/system-config/controller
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
exports.updatePermissions = exports.getPermissions = exports.updateSystemConfigs = exports.getSystemConfigs = void 0;
const systemConfigService = __importStar(require("./systemConfig.service"));
const systemConfig_validation_1 = require("./systemConfig.validation");
const response_util_1 = require("../../utils/response.util");
const app_error_util_1 = require("../../utils/app-error.util");
const getSystemConfigs = async (_req, res, next) => {
    try {
        const configs = await systemConfigService.getSystemConfigs();
        (0, response_util_1.sendSuccess)(res, 200, 'Lấy cấu hình hệ thống thành công', configs);
    }
    catch (error) {
        next(error);
    }
};
exports.getSystemConfigs = getSystemConfigs;
const updateSystemConfigs = async (req, res, next) => {
    try {
        const validation = (0, systemConfig_validation_1.validateSystemConfigs)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            throw new app_error_util_1.AppError(400, 'Dữ liệu cấu hình hệ thống không hợp lệ', validation.errors);
        }
        const updatedConfigs = await systemConfigService.updateSystemConfigs(validation.sanitizedData);
        (0, response_util_1.sendSuccess)(res, 200, 'Cập nhật cấu hình hệ thống thành công', updatedConfigs);
    }
    catch (error) {
        next(error);
    }
};
exports.updateSystemConfigs = updateSystemConfigs;
const getPermissions = async (_req, res, next) => {
    try {
        const permissions = await systemConfigService.getPermissions();
        (0, response_util_1.sendSuccess)(res, 200, 'Lấy ma trận phân quyền thành công', permissions);
    }
    catch (error) {
        next(error);
    }
};
exports.getPermissions = getPermissions;
const updatePermissions = async (req, res, next) => {
    try {
        const validation = (0, systemConfig_validation_1.validatePermissions)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            throw new app_error_util_1.AppError(400, 'Dữ liệu phân quyền không hợp lệ', validation.errors);
        }
        const permissions = await systemConfigService.updatePermissions(validation.sanitizedData);
        (0, response_util_1.sendSuccess)(res, 200, 'Lưu ma trận phân quyền thành công', permissions);
    }
    catch (error) {
        next(error);
    }
};
exports.updatePermissions = updatePermissions;
