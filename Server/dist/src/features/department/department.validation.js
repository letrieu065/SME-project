"use strict";
/**
 * @file department.validation.ts
 * @description Xác thực dữ liệu phân hệ Cơ cấu tổ chức
 * @module features/department/validation
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateUpdateDepartment = exports.validateCreateDepartment = void 0;
const zod_1 = require("zod");
const createDepartmentSchema = zod_1.z.object({
    maPB: zod_1.z
        .string({ message: 'Mã phòng ban không được để trống' })
        .trim()
        .toUpperCase()
        .min(1, 'Mã phòng ban không được để trống')
        .max(20, 'Mã phòng ban tối đa 20 ký tự'),
    tenPB: zod_1.z
        .string({ message: 'Tên phòng ban không được để trống' })
        .trim()
        .min(1, 'Tên phòng ban không được để trống')
        .max(100, 'Tên phòng ban tối đa 100 ký tự'),
    truongPhongMaNV: zod_1.z
        .string({ message: 'Mã trưởng phòng phải là chuỗi ký tự' })
        .trim()
        .min(1, 'Mã trưởng phòng không được rỗng')
        .max(20, 'Mã trưởng phòng tối đa 20 ký tự')
        .optional(),
    moTa: zod_1.z
        .string({ message: 'Mô tả phòng ban phải là chuỗi ký tự' })
        .trim()
        .max(500, 'Mô tả phòng ban tối đa 500 ký tự')
        .optional(),
});
const updateDepartmentSchema = zod_1.z.object({
    tenPB: zod_1.z
        .string({ message: 'Tên phòng ban phải là chuỗi ký tự' })
        .trim()
        .min(1, 'Tên phòng ban không được để trống')
        .max(100, 'Tên phòng ban tối đa 100 ký tự')
        .optional(),
    truongPhongMaNV: zod_1.z
        .string({ message: 'Mã trưởng phòng phải là chuỗi ký tự' })
        .trim()
        .min(1, 'Mã trưởng phòng không được rỗng')
        .max(20, 'Mã trưởng phòng tối đa 20 ký tự')
        .optional(),
    moTa: zod_1.z
        .string({ message: 'Mô tả phòng ban phải là chuỗi ký tự' })
        .trim()
        .max(500, 'Mô tả phòng ban tối đa 500 ký tự')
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
const validateCreateDepartment = (data) => {
    return parseWithSchema(createDepartmentSchema, data);
};
exports.validateCreateDepartment = validateCreateDepartment;
const validateUpdateDepartment = (data) => {
    return parseWithSchema(updateDepartmentSchema, data);
};
exports.validateUpdateDepartment = validateUpdateDepartment;
