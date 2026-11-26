/**
 * @file index.ts
 * @description Điểm khởi động chính của Backend Server (Server Entrypoint) viết bằng TypeScript
 */

import { createApp } from './src/app';

/**
 * Khởi động máy chủ HTTP Backend.
 *
 * @returns void
 */
export const startServer = (): void => {
  const app = createApp();
  const PORT: number = Number(process.env.PORT) || 5000;

  // TODO: Kiểm tra kết nối Cơ sở dữ liệu PostgreSQL trước khi listen
  // TODO: Nạp cấu hình tham số động hệ thống ban đầu vào bộ nhớ đệm nếu cần
  app.listen(PORT, (): void => {
    console.log(`[SERVER] Hệ thống HRM Backend (TypeScript) đang chạy tại cổng http://localhost:${PORT}`);
    console.log(`[SERVER] API v1 sẵn sàng tại: http://localhost:${PORT}/api/v1`);
  });
};

startServer();
