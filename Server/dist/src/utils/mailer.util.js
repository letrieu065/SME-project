"use strict";
/**
 * @file mailer.util.ts
 * @description Tiện ích gửi email hệ thống sử dụng Nodemailer
 * @module utils/mailer
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendWelcomeAccountEmail = exports.sendOtpEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const app_error_util_1 = require("./app-error.util");
const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
const SMTP_PORT = Number(process.env.SMTP_PORT) || 587;
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const MAIL_FROM = process.env.MAIL_FROM || `"Hệ thống HRM" <${SMTP_USER || 'no-reply@company.vn'}>`;
const transporter = nodemailer_1.default.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465, // true cho cổng 465 (SSL), false cho cổng 587 (STARTTLS)
    auth: SMTP_USER && SMTP_PASS
        ? {
            user: SMTP_USER,
            pass: SMTP_PASS,
        }
        : undefined,
});
const sendOtpEmail = async (toEmail, fullName, otp, expiresInMinutes) => {
    // Hỗ trợ môi trường Dev: nếu chưa điền SMTP trong .env thì in OTP ra terminal để test API
    if (!SMTP_USER || !SMTP_PASS) {
        if (process.env.NODE_ENV !== 'production') {
            console.warn(`[MAILER][DEV MODE] Chưa cấu hình SMTP. Mã OTP gửi tới ${toEmail} là: ${otp} (hiệu lực ${expiresInMinutes} phút)`);
            return;
        }
        throw new app_error_util_1.AppError(500, 'Dịch vụ gửi email chưa được cấu hình.');
    }
    const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 8px; color: #1f2937;">
      <h2 style="margin-top: 0; color: #111827;">Yêu cầu đặt lại mật khẩu</h2>
      <p>Xin chào <strong>${fullName}</strong>,</p>
      <p>Hệ thống vừa nhận được yêu cầu đặt lại mật khẩu cho tài khoản nhân sự của bạn. Vui lòng nhập mã OTP bên dưới để hoàn tất xác thực:</p>
      <div style="margin: 24px 0; padding: 16px; background-color: #f3f4f6; border-radius: 6px; text-align: center;">
        <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #2563eb;">${otp}</span>
      </div>
      <p>Mã xác thực có hiệu lực trong vòng <strong>${expiresInMinutes} phút</strong> và chỉ sử dụng được một lần.</p>
      <p style="color: #6b7280; font-size: 13px; margin-top: 24px; border-top: 1px solid #e5e7eb; padding-top: 16px;">
        Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email hoặc liên hệ bộ phận IT/HR để được hỗ trợ.
      </p>
    </div>
  `;
    try {
        await transporter.sendMail({
            from: MAIL_FROM,
            to: toEmail,
            subject: `[HRM] Mã xác thực đặt lại mật khẩu: ${otp}`,
            text: `Xin chào ${fullName}, mã OTP đặt lại mật khẩu của bạn là ${otp}. Mã có hiệu lực trong ${expiresInMinutes} phút.`,
            html: htmlContent,
        });
    }
    catch (error) {
        console.error('[MAILER ERROR]:', error);
        throw new app_error_util_1.AppError(500, 'Không thể gửi email xác thực vào lúc này. Vui lòng thử lại sau.');
    }
};
exports.sendOtpEmail = sendOtpEmail;
const sendWelcomeAccountEmail = async (toEmail, fullName, employeeCode, temporaryPassword) => {
    if (!SMTP_USER || !SMTP_PASS) {
        if (process.env.NODE_ENV !== 'production') {
            console.warn(`[MAILER][DEV MODE] Chưa cấu hình SMTP; email chào mừng cho ${employeeCode} chưa được gửi.`);
            return;
        }
        throw new app_error_util_1.AppError(500, 'Dịch vụ gửi email chưa được cấu hình. Tài khoản chưa thể hoàn tất.');
    }
    const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 8px; color: #1f2937;">
      <h2 style="margin-top: 0; color: #111827;">Tài khoản PTIT HRM đã được tạo</h2>
      <p>Xin chào <strong>${fullName}</strong>,</p>
      <p>Tài khoản đăng nhập hệ thống HRM của bạn đã được tạo.</p>
      <p><strong>Email:</strong> ${toEmail}</p>
      <p><strong>Mật khẩu tạm thời:</strong></p>
      <div style="margin: 16px 0; padding: 14px; background-color: #f3f4f6; border-radius: 6px; text-align: center; font-size: 22px; font-weight: bold; letter-spacing: 2px;">${temporaryPassword}</div>
      <p>Vui lòng đăng nhập và đổi mật khẩu ngay sau lần đăng nhập đầu tiên.</p>
      <p style="color: #6b7280; font-size: 13px; margin-top: 24px; border-top: 1px solid #e5e7eb; padding-top: 16px;">Nếu bạn không yêu cầu tài khoản này, hãy liên hệ bộ phận HR/IT.</p>
    </div>
  `;
    try {
        await transporter.sendMail({
            from: MAIL_FROM,
            to: toEmail,
            subject: '[HRM] Thông tin tài khoản đăng nhập',
            text: `Tài khoản PTIT HRM của bạn đã được tạo. Email: ${toEmail}. Mật khẩu tạm thời: ${temporaryPassword}. Vui lòng đổi mật khẩu sau khi đăng nhập.`,
            html: htmlContent,
        });
    }
    catch (error) {
        console.error('[MAILER ERROR]:', error);
        throw new app_error_util_1.AppError(500, 'Không thể gửi thông tin tài khoản qua email. Vui lòng thử lại sau.');
    }
};
exports.sendWelcomeAccountEmail = sendWelcomeAccountEmail;
