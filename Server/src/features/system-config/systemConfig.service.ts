/**
 * @file systemConfig.service.ts
 * @description Tầng nghiệp vụ Quản trị cấu hình động hệ thống (NFR-1)
 * @module features/system-config/service
 */

import prisma from '../../config/prisma';
import { SystemConfigDto, SystemConfigResponse } from './systemConfig.types';

const DEFAULT_CONFIG: Required<SystemConfigDto> = {
  mucGiamTruBanThan: 15_500_000,
  mucGiamTruPhuThuoc: 6_200_000,
  tyLeBaoHiemBatBuoc: 0.105,
  heSoLuongOT: 1.5,
  gioBatDauCa: '08:00',
  gioKetThucCa: '17:30',
  thoiGianChoPhepTrePhut: 15,
  soNgayPhepNamMacDinh: 12,
  viDoCongTy: 10.7769,
  kinhDoCongTy: 106.7009,
};

const CONFIG_KEY = 'GLOBAL_SYSTEM_CONFIG';

const ensureConfigTable = async (): Promise<void> => {
  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS system_configs (
      key TEXT PRIMARY KEY,
      value JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
};

export const getSystemConfigs = async (): Promise<SystemConfigResponse> => {
  await ensureConfigTable();
  const rows = await prisma.$queryRaw<Array<{ value: Partial<SystemConfigDto> }>>`
    SELECT value FROM system_configs WHERE key = ${CONFIG_KEY} LIMIT 1
  `;
  const saved = rows[0]?.value ?? {};
  return { ...DEFAULT_CONFIG, ...saved };
};

export const updateSystemConfigs = async (configData: SystemConfigDto): Promise<SystemConfigResponse> => {
  const current = await getSystemConfigs();
  const nextConfig: SystemConfigResponse = {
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
  };

  await prisma.$executeRaw`
    INSERT INTO system_configs (key, value, updated_at)
    VALUES (${CONFIG_KEY}, ${JSON.stringify(nextConfig)}::jsonb, NOW())
    ON CONFLICT (key) DO UPDATE
    SET value = EXCLUDED.value, updated_at = NOW()
  `;

  return nextConfig;
};
