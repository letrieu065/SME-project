"use strict";
/**
 * @file employee.controller.ts
 * @description Controller điều phối yêu cầu cho phân hệ Hồ sơ nhân sự
 * @module features/employee/controller
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateMyProfile = exports.updateEmployee = exports.createEmployee = exports.getEmployeeById = exports.getAllEmployees = void 0;
const employeeService = __importStar(require("./employee.service"));
const employee_validation_1 = require("./employee.validation");
const response_util_1 = require("../../utils/response.util");
const app_error_util_1 = require("../../utils/app-error.util");
const getAllEmployees = async (req, res, next) => {
    try {
        const validation = (0, employee_validation_1.validateGetEmployeesQuery)(req.query);
        if (!validation.isValid || !validation.sanitizedData) {
            throw new app_error_util_1.AppError(400, 'Tham số truy vấn không hợp lệ', validation.errors);
        }
        const result = await employeeService.getAllEmployees(validation.sanitizedData, req.user);
        (0, response_util_1.sendPaginated)(res, 200, 'Lấy danh sách nhân sự thành công', result.employees, result.pagination);
    }
    catch (error) {
        next(error);
    }
};
exports.getAllEmployees = getAllEmployees;
const getEmployeeById = async (req, res, next) => {
    try {
        const maNV = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const employee = await employeeService.getEmployeeById(maNV, req.user);
        (0, response_util_1.sendSuccess)(res, 200, 'Lấy thông tin nhân sự thành công', employee);
    }
    catch (error) {
        next(error);
    }
};
exports.getEmployeeById = getEmployeeById;
const createEmployee = async (req, res, next) => {
    try {
        const validation = (0, employee_validation_1.validateCreateEmployee)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            throw new app_error_util_1.AppError(400, 'Dữ liệu nhân sự không hợp lệ', validation.errors);
        }
        const newEmployee = await employeeService.createEmployee(validation.sanitizedData, req.user);
        (0, response_util_1.sendSuccess)(res, 201, 'Tiếp nhận nhân sự thành công', newEmployee);
    }
    catch (error) {
        next(error);
    }
};
exports.createEmployee = createEmployee;
const updateEmployee = async (req, res, next) => {
    try {
        const maNV = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const validation = (0, employee_validation_1.validateUpdateEmployee)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            throw new app_error_util_1.AppError(400, 'Dữ liệu cập nhật nhân viên không hợp lệ', validation.errors);
        }
        const updated = await employeeService.updateEmployee(maNV, validation.sanitizedData, req.user);
        (0, response_util_1.sendSuccess)(res, 200, 'Cập nhật hồ sơ nhân viên thành công', updated);
    }
    catch (error) {
        next(error);
    }
};
exports.updateEmployee = updateEmployee;
const updateMyProfile = async (req, res, next) => {
    try {
        const userId = req.user.sub;
        const validation = (0, employee_validation_1.validateUpdateMyProfile)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            throw new app_error_util_1.AppError(400, 'Dữ liệu cập nhật không hợp lệ', validation.errors);
        }
        const updatedEmployee = await employeeService.updateMyProfile(userId, validation.sanitizedData);
        (0, response_util_1.sendSuccess)(res, 200, 'Cập nhật hồ sơ cá nhân thành công', updatedEmployee);
    }
    catch (error) {
        next(error);
    }
};
exports.updateMyProfile = updateMyProfile;
