/**
 * @file location.service.ts
 * @description Tầng nghiệp vụ cấu hình tọa độ văn phòng
 * @module features/location/service
 */

import { UpdateLocationDto, LocationResponse } from './location.types';

export const getAllLocations = async (): Promise<LocationResponse[]> => {
  // TODO: Truy vấn danh sách địa điểm từ bảng DiaDiem
  throw new Error('Method not implemented.');
};

export const updateLocation = async (
  locationId: string,
  locationData: UpdateLocationDto
): Promise<LocationResponse> => {
  // TODO: Cập nhật tọa độ và bán kính địa điểm trong CSDL
  throw new Error('Method not implemented.');
};
