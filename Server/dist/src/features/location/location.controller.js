"use strict";
/**
 * @file location.controller.ts
 * @description Controller điều phối yêu cầu cho phân hệ Địa điểm văn phòng
 * @module features/location/controller
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateLocation = exports.getAllLocations = void 0;
const getAllLocations = async (req, res, next) => {
    // TODO: Gọi locationService.getAllLocations()
    // TODO: Trả về sendSuccess(res, 200, "Lấy danh sách địa điểm thành công.", locations)
    throw new Error('Method not implemented.');
};
exports.getAllLocations = getAllLocations;
const updateLocation = async (req, res, next) => {
    // TODO: Lấy locationId từ req.params.id, gọi locationService.updateLocation(locationId, req.body)
    // TODO: Trả về sendSuccess(res, 200, "Cập nhật địa điểm thành công.", updatedLocation)
    throw new Error('Method not implemented.');
};
exports.updateLocation = updateLocation;
