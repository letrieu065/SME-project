"use strict";
/**
 * @file systemConfig.service.ts
 * @description Tầng nghiệp vụ Quản trị cấu hình động hệ thống (NFR-1)
 * @module features/system-config/service
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updatePermissions = exports.getPermissions = exports.updateSystemConfigs = exports.getSystemConfigs = void 0;
const prisma_1 = __importDefault(require("../../config/prisma"));
const DEFAULT_CONFIG = {
    mucGiamTruBanThan: 15_500_000,
    mucGiamTruPhuThuoc: 6_200_000,
    tyLeBaoHiemBatBuoc: 0.105,
    heSoLuongOT: 1.5,
    gioBatDauCa: '08:00',
    gioKetThucCa: '17:00',
    thoiGianChoPhepTrePhut: 15,
    soNgayPhepNamMacDinh: 12,
    viDoCongTy: 10.7769,
    kinhDoCongTy: 106.7009,
    officeRadiusMeters: 100,
    gpsMaxAccuracyMeters: 50,
    gpsToleranceMeters: 20,
};
const CONFIG_KEY = 'GLOBAL_SYSTEM_CONFIG';
const PERMISSIONS_KEY = 'GLOBAL_PERMISSION_MATRIX';
const ensureConfigTable = async () => {
    await prisma_1.default.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS system_configs (
      key TEXT PRIMARY KEY,
      value JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
};
const getSystemConfigs = async () => {
    await ensureConfigTable();
    const rows = await prisma_1.default.$queryRaw `
    SELECT value FROM system_configs WHERE key = ${CONFIG_KEY} LIMIT 1
  `;
    const saved = rows[0]?.value ?? {};
    return { ...DEFAULT_CONFIG, ...saved };
};
exports.getSystemConfigs = getSystemConfigs;
const updateSystemConfigs = async (configData) => {
    const current = await (0, exports.getSystemConfigs)();
    const nextConfig = {
        ...current,
        ...(configData.mucGiamTruBanThan !== undefined && { mucGiamTruBanThan: configData.mucGiamTruBanThan }),
        ...(configData.mucGiamTruPhuThuoc !== undefined && { mucGiamTruPhuThuoc: configData.mucGiamTruPhuThuoc }),
        ...(configData.tyLeBaoHiemBatBuoc !== undefined && { tyLeBaoHiemBatBuoc: configData.tyLeBaoHiemBatBuoc }),
        ...(configData.heSoLuongOT !== undefined && { heSoLuongOT: configData.heSoLuongOT }),
        ...(configData.gioBatDauCa !== undefined && { gioBatDauCa: configData.gioBatDauCa }),
        ...(configData.gioKetThucCa !== undefined && { gioKetThucCa: configData.gioKetThucCa }),
        ...(configData.thoiGianChoPhepTrePhut !== undefined && { thoiGianChoPhepTrePhut: configData.thoiGianChoPhepTrePhut }),
        ...(configData.soNgayPhepNamMacDinh !== undefined && { soNgayPhepNamMacDinh: configData.soNgayPhepNamMacDinh }),
        ...(configData.viDoCongTy !== undefined && { viDoCongTy: configData.viDoCongTy }),
        ...(configData.kinhDoCongTy !== undefined && { kinhDoCongTy: configData.kinhDoCongTy }),
        ...(configData.officeRadiusMeters !== undefined && { officeRadiusMeters: configData.officeRadiusMeters }),
        ...(configData.gpsMaxAccuracyMeters !== undefined && { gpsMaxAccuracyMeters: configData.gpsMaxAccuracyMeters }),
        ...(configData.gpsToleranceMeters !== undefined && { gpsToleranceMeters: configData.gpsToleranceMeters }),
    };
    await prisma_1.default.$executeRaw `
    INSERT INTO system_configs (key, value, updated_at)
    VALUES (${CONFIG_KEY}, ${JSON.stringify(nextConfig)}::jsonb, NOW())
    ON CONFLICT (key) DO UPDATE
    SET value = EXCLUDED.value, updated_at = NOW()
  `;
    return nextConfig;
};
exports.updateSystemConfigs = updateSystemConfigs;
const getPermissions = async () => {
    await ensureConfigTable();
    const rows = await prisma_1.default.$queryRaw `
    SELECT value FROM system_configs WHERE key = ${PERMISSIONS_KEY} LIMIT 1
  `;
    return Array.isArray(rows[0]?.value) ? rows[0].value : [];
};
exports.getPermissions = getPermissions;
const updatePermissions = async (permissions) => {
    await ensureConfigTable();
    await prisma_1.default.$executeRaw `
    INSERT INTO system_configs (key, value, updated_at)
    VALUES (${PERMISSIONS_KEY}, ${JSON.stringify(permissions)}::jsonb, NOW())
    ON CONFLICT (key) DO UPDATE
    SET value = EXCLUDED.value, updated_at = NOW()
  `;
    return permissions;
};
exports.updatePermissions = updatePermissions;
