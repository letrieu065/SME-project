/**
 * @file app.ts
 * @description Cấu hình ứng dụng Express bằng TypeScript, thiết lập middleware toàn cục và ánh xạ router
 * @module app
 */

import express, { Application, Request, Response } from 'express';
import v1Router from './api/v1.routes';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import cors from 'cors';
import helmet from 'helmet';

/**
 * Khởi tạo và cấu hình ứng dụng Express.
 *
 * @returns Express Application instance
 */
export const createApp = (): Application => {
  const app: Application = express();

  // Cài đặt Global Middlewares
  app.use(helmet()); // Bảo mật HTTP headers
  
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

  const isAllowedOrigin = (origin: string): boolean => {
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

  app.use(
    cors({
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
    })
  );

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Endpoint kiểm tra sức khỏe hệ thống
  app.get('/health', (req: Request, res: Response): void => {
    res.status(200).json({
      status: 'OK',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  });

  // Ánh xạ toàn bộ API v1 theo tiền tố /api/v1
  app.use('/api/v1', v1Router);

  // Middleware xử lý 404 Route Not Found
  app.use(notFoundHandler);

  // Middleware xử lý lỗi tập trung toàn hệ thống
  app.use(errorHandler);

  return app;
};

export default createApp;
