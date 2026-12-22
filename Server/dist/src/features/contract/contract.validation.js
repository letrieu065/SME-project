"use strict";
/**
 * @file contract.validation.ts
 * @description Xác thực dữ liệu hợp đồng lao động
 * @module features/contract/validation
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateUpdateContract = exports.validateCreateContract = void 0;
const zod_1 = require("zod");
const isValidDateString = (val) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(val))
        return false;
    const date = new Date(`${val}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(val);
};
const dateStringRule = (fieldName) => zod_1.z
    .string({ message: `${fieldName} không được để trống` })
    .trim()
    .refine(isValidDateString, {
    message: `${fieldName} phải đúng định dạng YYYY-MM-DD và là ngày hợp lệ`,
});
// Tương thích với enum/union ContractType khai báo trong ../../types
const contractTypeRule = zod_1.z.enum(['THU_VIEC', 'XAC_DINH_THOI_HAN', 'KHONG_XAC_DINH_THOI_HAN'], { message: 'Loại hợp đồng không hợp lệ (THU_VIEC, XAC_DINH_THOI_HAN, KHONG_XAC_DINH_THOI_HAN)' });
const createContractSchema = zod_1.z
    .object({
    maHopDong: zod_1.z
        .string({ message: 'Mã hợp đồng không được để trống' })
        .trim()
        .min(1, 'Mã hợp đồng không được để trống')
        .max(20, 'Mã hợp đồng tối đa 20 ký tự'),
    maNV: zod_1.z
        .string({ message: 'Mã nhân viên không được để trống' })
        .trim()
        .min(1, 'Mã nhân viên không được để trống')
        .max(20, 'Mã nhân viên tối đa 20 ký tự'),
    loai: contractTypeRule,
    ngayBatDau: dateStringRule('Ngày bắt đầu'),
    ngayKetThuc: dateStringRule('Ngày kết thúc').optional(),
    luongCoBan: zod_1.z
        .number({ message: 'Lương cơ bản phải là số' })
        .positive('Lương cơ bản phải lớn hơn 0'),
    phuCap: zod_1.z
        .number({ message: 'Phụ cấp phải là số' })
        .min(0, 'Phụ cấp phải lớn hơn hoặc bằng 0')
        .optional(),
})
    .refine((data) => !data.ngayKetThuc ||
    new Date(`${data.ngayKetThuc}T00:00:00.000Z`) >=
        new Date(`${data.ngayBatDau}T00:00:00.000Z`), {
    message: 'Ngày kết thúc không được nhỏ hơn ngày bắt đầu',
    path: ['ngayKetThuc'],
});
const updateContractSchema = zod_1.z.object({
    loai: contractTypeRule.optional(),
    ngayKetThuc: dateStringRule('Ngày kết thúc').optional(),
    luongCoBan: zod_1.z
        .number({ message: 'Lương cơ bản phải là số' })
        .positive('Lương cơ bản phải lớn hơn 0')
        .optional(),
    phuCap: zod_1.z
        .number({ message: 'Phụ cấp phải là số' })
        .min(0, 'Phụ cấp phải lớn hơn hoặc bằng 0')
        .optional(),
});
function parseWithSchema(schema, data) {
    const result = schema.safeParse(data);
    if (!result.success) {
        const errors = result.error.issues.map((issue) => ({
            field: issue.path.join('.'),
            message: issue.message,
        }));
        return { isValid: false, errors };
    }
    return {
        isValid: true,
        sanitizedData: result.data,
        errors: [],
    };
}
const validateCreateContract = (data) => {
    return parseWithSchema(createContractSchema, data);
};
exports.validateCreateContract = validateCreateContract;
const validateUpdateContract = (data) => {
    return parseWithSchema(updateContractSchema, data);
};
exports.validateUpdateContract = validateUpdateContract;
