"use strict";
/**
 * @file contract.controller.ts
 * @description Controller điều phối yêu cầu cho phân hệ Hợp đồng lao động
 * @module features/contract/controller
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
exports.updateContract = exports.createContract = exports.getAllContracts = void 0;
const contractService = __importStar(require("./contract.service"));
const contract_validation_1 = require("./contract.validation");
const response_util_1 = require("../../utils/response.util");
const getAllContracts = async (req, res, next) => {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Phiên đăng nhập không hợp lệ.',
            });
            return;
        }
        const contracts = await contractService.getAllContracts(req.query, req.user);
        (0, response_util_1.sendSuccess)(res, 200, 'Lấy danh sách hợp đồng thành công.', contracts);
    }
    catch (error) {
        next(error);
    }
};
exports.getAllContracts = getAllContracts;
const createContract = async (req, res, next) => {
    try {
        const validation = (0, contract_validation_1.validateCreateContract)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            res.status(400).json({
                success: false,
                message: 'Dữ liệu tạo hợp đồng không hợp lệ.',
                errors: validation.errors,
            });
            return;
        }
        const contract = await contractService.createContract(validation.sanitizedData);
        (0, response_util_1.sendSuccess)(res, 201, 'Tạo hợp đồng lao động thành công.', contract);
    }
    catch (error) {
        next(error);
    }
};
exports.createContract = createContract;
const updateContract = async (req, res, next) => {
    try {
        const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
        const contractId = rawId?.trim();
        if (!contractId) {
            res.status(400).json({
                success: false,
                message: 'Mã hợp đồng trên đường dẫn không hợp lệ.',
            });
            return;
        }
        const validation = (0, contract_validation_1.validateUpdateContract)(req.body);
        if (!validation.isValid || !validation.sanitizedData) {
            res.status(400).json({
                success: false,
                message: 'Dữ liệu cập nhật hợp đồng không hợp lệ.',
                errors: validation.errors,
            });
            return;
        }
        const updatedContract = await contractService.updateContract(contractId, validation.sanitizedData);
        (0, response_util_1.sendSuccess)(res, 200, 'Cập nhật hợp đồng lao động thành công.', updatedContract);
    }
    catch (error) {
        next(error);
    }
};
exports.updateContract = updateContract;
