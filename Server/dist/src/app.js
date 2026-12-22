"use strict";
/**
 * @file app.ts
 * @description Cấu hình ứng dụng Express bằng TypeScript, thiết lập middleware toàn cục và ánh xạ router
 * @module app
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = void 0;
const express_1 = __importDefault(require("express"));
const v1_routes_1 = __importDefault(require("./api/v1.routes"));
const error_middleware_1 = require("./middleware/error.middleware");
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
/**
 * Khởi tạo và cấu hình ứng dụng Express.
 *
 * @returns Express Application instance
 */
const createApp = () => {
    const app = (0, express_1.default)();
    // Cài đặt Global Middlewares
    app.use((0, helmet_1.default)()); // Bảo mật HTTP headers
    // CORS dùng whitelist cấu hình; môi trường development mở localhost để chạy Vite ở cổng động.
    const clientUrls = (process.env.CLIENT_URL || '')
        .split(',')
        .map((url) => url.trim().replace(/\/$/, ''))
        .filter(Boolean);
    const allowedOrigins = [
        ...clientUrls,
        'http://localhost:3000',
        'http://localhost:3001',
        'http://localhost:3002',
        'http://127.0.0.1:3000',
        'http://127.0.0.1:3001',
        'http://127.0.0.1:3002',
    ];
    const isAllowedOrigin = (origin) => {
        const normalizedOrigin = origin.replace(/\/$/, '');
        if (allowedOrigins.includes(normalizedOrigin)) {
            return true;
        }
        // Cho phép tất cả các cổng localhost / 127.0.0.1 khi ở môi trường development
        if (process.env.NODE_ENV !== 'production') {
            if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalizedOrigin)) {
                return true;
            }
        }
        return false;
    };
    app.use((0, cors_1.default)({
        origin: (origin, callback) => {
            // Cho phép requests không có origin (mobile apps, server-to-server, curl) hoặc origin nằm trong whitelist
            if (!origin || isAllowedOrigin(origin)) {
                return callback(null, true);
            }
            return callback(new Error('Blocked by CORS policy'));
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'x-signature', 'x-webhook-secret'],
    }));
    app.use(express_1.default.json());
    app.use(express_1.default.urlencoded({ extended: true }));
    // Endpoint kiểm tra sức khỏe hệ thống
    app.get('/health', (req, res) => {
        res.status(200).json({
            status: 'OK',
            uptime: process.uptime(),
            timestamp: new Date().toISOString(),
        });
    });
    // Ánh xạ toàn bộ API v1 theo tiền tố /api/v1
    app.use('/api/v1', v1_routes_1.default);
    // Middleware xử lý 404 Route Not Found
    app.use(error_middleware_1.notFoundHandler);
    // Middleware xử lý lỗi tập trung toàn hệ thống
    app.use(error_middleware_1.errorHandler);
    return app;
};
exports.createApp = createApp;
exports.default = exports.createApp;
