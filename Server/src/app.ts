/**
 * @file app.ts
 * @description Cấu hình ứng dụng Express bằng TypeScript, thiết lập middleware toàn cục và ánh xạ router
 * @module app
 */

import express, { Application, Request, Response } from 'express';
import v1Router from './api/v1.routes';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';

/**
 * Khởi tạo và cấu hình ứng dụng Express.
 *
 * @returns Express Application instance
 */
export const createApp = (): Application => {
  const app: Application = express();

  // TODO: Cấu hình CORS middleware
  // TODO: Cấu hình Helmet bảo mật HTTP headers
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
