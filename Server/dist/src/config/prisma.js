"use strict";
/**
 * @file prisma.ts
 * @description Khởi tạo Prisma Client singleton sử dụng PrismaPg driver adapter (Prisma 7)
 * @module config/prisma
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = exports.pool = void 0;
require("dotenv/config");
const adapter_pg_1 = require("@prisma/adapter-pg");
const client_1 = require("../generated/prisma/client");
const pg_1 = require("pg");
const connectionString = process.env.DATABASE_URL;
exports.pool = new pg_1.Pool({
    connectionString,
    max: 20,
    idleTimeoutMillis: 30000,
    ssl: {
        rejectUnauthorized: false
    }
});
const globalForPrisma = globalThis;
const createPrismaClient = () => {
    const adapter = new adapter_pg_1.PrismaPg(exports.pool);
    return new client_1.PrismaClient({
        adapter,
        log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    });
};
exports.prisma = globalForPrisma.prisma ?? createPrismaClient();
if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = exports.prisma;
}
exports.default = exports.prisma;
