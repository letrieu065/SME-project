-- Đổi vai trò nghiệp vụ từ Giám đốc sang Kế toán.
-- Chỉ chạy migration này trên database test/dev đã được xác nhận.

ALTER TYPE "role_enum"
  RENAME VALUE 'DIRECTOR' TO 'ACCOUNTANT';
