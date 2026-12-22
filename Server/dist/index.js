"use strict";
/**
 * @file index.ts
 * @description Điểm khởi động chính của Backend Server (Server Entrypoint) viết bằng TypeScript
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
exports.startServer = void 0;
const app_1 = require("./src/app");
const prisma_1 = __importStar(require("./src/config/prisma"));
/**
 * Khởi động máy chủ HTTP Backend.
 *
 * @returns void
 */
const startServer = async () => {
    const app = (0, app_1.createApp)();
    const PORT = Number(process.env.PORT) || 5000;
    try {
        await prisma_1.default.$connect();
        console.log('Đã kết nối Database PostgreSQL thành công!');
        const server = app.listen(PORT, () => {
            console.log(`Server đang chạy tại http://localhost:${PORT}`);
        });
        let isShuttingDown = false;
        const gracefulShutdown = async (signal) => {
            if (isShuttingDown)
                return;
            isShuttingDown = true;
            console.log(`\nNhận tín hiệu ${signal}. Đang đóng các kết nối an toàn...`);
            server.close(async () => {
                try {
                    await prisma_1.default.$disconnect();
                    await prisma_1.pool.end();
                    console.log('Server đã tắt hoàn toàn.');
                    process.exit(0);
                }
                catch (error) {
                    console.error('Lỗi khi đóng kết nối:', error);
                    process.exit(1);
                }
            });
        };
        process.on('SIGINT', () => gracefulShutdown('SIGINT'));
        process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    }
    catch (error) {
        console.error('Lỗi khi khởi động server:', error);
        process.exit(1);
    }
};
exports.startServer = startServer;
(0, exports.startServer)();
