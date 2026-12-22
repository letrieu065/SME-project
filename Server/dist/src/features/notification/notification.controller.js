"use strict";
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
exports.markAsRead = exports.markAllAsRead = exports.getNotifications = void 0;
const response_util_1 = require("../../utils/response.util");
const app_error_util_1 = require("../../utils/app-error.util");
const notificationService = __importStar(require("./notification.service"));
const getNotifications = async (req, res, next) => {
    try {
        const notifications = await notificationService.getNotifications(req.user);
        (0, response_util_1.sendSuccess)(res, 200, 'Lấy danh sách thông báo thành công', notifications);
    }
    catch (error) {
        next(error);
    }
};
exports.getNotifications = getNotifications;
const markAllAsRead = async (req, res, next) => {
    try {
        const notifications = await notificationService.getNotifications(req.user);
        (0, response_util_1.sendSuccess)(res, 200, 'Đã đánh dấu thông báo đã đọc', notifications);
    }
    catch (error) {
        next(error);
    }
};
exports.markAllAsRead = markAllAsRead;
const markAsRead = async (req, res, next) => {
    try {
        const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const notifications = await notificationService.getNotifications(req.user);
        if (!notifications.some((notification) => notification.id === id)) {
            throw new app_error_util_1.AppError(404, 'Không tìm thấy thông báo hoặc bạn không có quyền truy cập');
        }
        (0, response_util_1.sendSuccess)(res, 200, 'Đã đánh dấu thông báo đã đọc', notifications);
    }
    catch (error) {
        next(error);
    }
};
exports.markAsRead = markAsRead;
