/**
 * @file systemConfig.service.ts
 * @description Tầng nghiệp vụ Quản trị cấu hình động hệ thống (NFR-1)
 * @module features/system-config/service
 */

import { SystemConfigDto, SystemConfigResponse } from './systemConfig.types';

const systemConfigStore: Required<SystemConfigDto> = {
  mucGiamTruBanThan: 15_500_000,
  mucGiamTruPhuThuoc: 6_200_000,
  tyLeBaoHiemBatBuoc: 0.105,
  heSoLuongOT: 1.5,
  gioBatDauCa: '08:00',
  gioKetThucCa: '17:30',
  thoiGianChoPhepTrePhut: 15,
  soNgayPhepNamMacDinh: 12,
};

export const getSystemConfigs = async (): Promise<SystemConfigResponse> => {
  return { ...systemConfigStore };
};

export const updateSystemConfigs = async (configData: SystemConfigDto): Promise<SystemConfigResponse> => {
  if (configData.mucGiamTruBanThan !== undefined) {
    systemConfigStore.mucGiamTruBanThan = configData.mucGiamTruBanThan;
  }
  if (configData.mucGiamTruPhuThuoc !== undefined) {
    systemConfigStore.mucGiamTruPhuThuoc = configData.mucGiamTruPhuThuoc;
  }
  if (configData.tyLeBaoHiemBatBuoc !== undefined) {
    systemConfigStore.tyLeBaoHiemBatBuoc = configData.tyLeBaoHiemBatBuoc;
  }
  if (configData.heSoLuongOT !== undefined) {
    systemConfigStore.heSoLuongOT = configData.heSoLuongOT;
  }
  if (configData.gioBatDauCa !== undefined) {
    systemConfigStore.gioBatDauCa = configData.gioBatDauCa;
  }
  if (configData.gioKetThucCa !== undefined) {
    systemConfigStore.gioKetThucCa = configData.gioKetThucCa;
  }
  if (configData.thoiGianChoPhepTrePhut !== undefined) {
    systemConfigStore.thoiGianChoPhepTrePhut = configData.thoiGianChoPhepTrePhut;
  }
  if (configData.soNgayPhepNamMacDinh !== undefined) {
    systemConfigStore.soNgayPhepNamMacDinh = configData.soNgayPhepNamMacDinh;
  }

  return { ...systemConfigStore };
};
