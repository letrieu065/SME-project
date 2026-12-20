-- Bổ sung trạng thái bảo mật bền vững cho OTP và thu hồi JWT.
-- Migration này chỉ được chạy trên database test/dev đã được kiểm tra trước.

ALTER TABLE "tai_khoan"
  ADD COLUMN "otp_failed_attempts" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "otp_locked_until" TIMESTAMPTZ,
  ADD COLUMN "token_version" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "tai_khoan"
  ADD CONSTRAINT "chk_tai_khoan_otp_failed_attempts" CHECK ("otp_failed_attempts" >= 0),
  ADD CONSTRAINT "chk_tai_khoan_token_version" CHECK ("token_version" >= 0);
