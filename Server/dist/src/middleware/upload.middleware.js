"use strict";
/**
 * @file upload.middleware.ts
 * @description Middleware tiếp nhận và xử lý tải lên tệp tin minh chứng (Ảnh khám bệnh, đơn thuốc) dạng multipart/form-data
 * @module middleware/upload
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadProofFile = exports.validateProofFile = exports.MAX_FILE_SIZE_BYTES = exports.PROOF_FILE_FIELD = void 0;
const multer_1 = __importDefault(require("multer"));
const app_error_util_1 = require("../utils/app-error.util");
exports.PROOF_FILE_FIELD = 'fileMinhChung';
exports.MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf',
]);
const validateProofFile = (file) => {
    const extension = (file.originalname || '').split('.').pop()?.toLowerCase();
    const expectedMimeByExtension = {
        jpg: ['image/jpeg'],
        jpeg: ['image/jpeg'],
        png: ['image/png'],
        webp: ['image/webp'],
        pdf: ['application/pdf'],
    };
    const extensionValid = extension !== undefined && extension in expectedMimeByExtension;
    const mimeMatchesExtension = extensionValid && expectedMimeByExtension[extension].includes(file.mimetype);
    if (!ALLOWED_MIME_TYPES.has(file.mimetype) || !mimeMatchesExtension) {
        return 'Định dạng tệp không hợp lệ. Chỉ chấp nhận JPEG, PNG, WEBP hoặc PDF.';
    }
    if (file.size > exports.MAX_FILE_SIZE_BYTES) {
        return 'Kích thước tệp tin vượt quá giới hạn tối đa 5MB.';
    }
    return undefined;
};
exports.validateProofFile = validateProofFile;
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: exports.MAX_FILE_SIZE_BYTES,
    },
    fileFilter: (_req, file, cb) => {
        const validationError = (0, exports.validateProofFile)(file);
        if (validationError) {
            cb(new app_error_util_1.AppError(400, validationError));
            return;
        }
        cb(null, true);
    },
}).single(exports.PROOF_FILE_FIELD);
/**
 * Middleware cấu hình tiếp nhận tệp tin đính kèm cho đơn từ (Multer middleware).
 */
const uploadProofFile = (req, res, next) => {
    upload(req, res, (err) => {
        if (err instanceof multer_1.default.MulterError) {
            const multerErr = err;
            if (multerErr.code === 'LIMIT_FILE_SIZE') {
                next(new app_error_util_1.AppError(400, 'Kích thước tệp tin vượt quá giới hạn tối đa 5MB.'));
                return;
            }
            if (multerErr.code === 'LIMIT_UNEXPECTED_FILE') {
                next(new app_error_util_1.AppError(400, `Tên trường tệp không hợp lệ. Hãy dùng '${exports.PROOF_FILE_FIELD}'.`));
                return;
            }
            next(new app_error_util_1.AppError(400, `Lỗi tải lên tệp tin: ${multerErr.message ?? 'Không hợp lệ'}`));
            return;
        }
        if (err) {
            if (err instanceof Error &&
                (err.message.includes('Multipart') || err.message.includes('Unexpected end of form'))) {
                next(new app_error_util_1.AppError(400, 'Dữ liệu multipart/form-data không hợp lệ.'));
                return;
            }
            next(err);
            return;
        }
        const file = req.file;
        if (file?.buffer && file.buffer.length >= 4) {
            const b = file.buffer;
            const isJpeg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
            const isPng = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
            const isPdf = b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46;
            const isWebp = b.length >= 12 &&
                b.subarray(0, 4).toString('ascii') === 'RIFF' &&
                b.subarray(8, 12).toString('ascii') === 'WEBP';
            if (!isJpeg && !isPng && !isPdf && !isWebp) {
                next(new app_error_util_1.AppError(400, 'Nội dung tệp tin không khớp với định dạng cho phép (magic bytes không hợp lệ).'));
                return;
            }
        }
        next();
    });
};
exports.uploadProofFile = uploadProofFile;
