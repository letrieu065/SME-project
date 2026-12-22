"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getNotifications = void 0;
const prisma_1 = __importDefault(require("../../config/prisma"));
const requestTypeLabels = {
    NGHI_PHEP_NAM: 'đơn nghỉ phép năm',
    NGHI_OM: 'đơn nghỉ ốm',
    XIN_DI_MUON_VE_SOM: 'đơn xin đi muộn/về sớm',
    LAM_THEM_GIO_OT: 'đơn làm thêm giờ',
    GIAI_TRINH_QUEN_CHAM_CONG: 'yêu cầu giải trình công',
};
const toNotificationType = (loai) => loai === 'GIAI_TRINH_QUEN_CHAM_CONG' ? 'attendance_explanation' : 'leave_request';
const toIsoTimestamp = (value, fallback) => (value ?? fallback).toISOString();
const mapManagerNotification = (request) => ({
    id: `request-pending-${request.maDon}`,
    title: `${request.tenNV} gửi ${requestTypeLabels[request.loai]}`,
    timestamp: toIsoTimestamp(request.ngayGui, request.ngayGui),
    isRead: false,
    type: toNotificationType(request.loai),
});
const mapEmployeeNotification = (request) => ({
    id: `request-result-${request.maDon}`,
    title: request.trangThai === 'DA_DUYET'
        ? `${requestTypeLabels[request.loai]} đã được duyệt`
        : `${requestTypeLabels[request.loai]} đã bị từ chối`,
    timestamp: toIsoTimestamp(request.ngayDuyet, request.ngayGui),
    isRead: false,
    type: toNotificationType(request.loai),
});
const getVisibleRequests = async (currentUser) => {
    const isManagementRole = currentUser.roles.some((role) => ['MANAGER', 'HR', 'DIRECTOR', 'ADMIN'].includes(role));
    if (isManagementRole) {
        const where = currentUser.roles.includes('MANAGER')
            ? {
                trangThai: 'CHO_DUYET',
                maNV: { not: currentUser.sub },
                nhanVien: { maPB: currentUser.maPB, vaiTro: 'EMPLOYEE' },
            }
            : currentUser.roles.includes('HR')
                ? {
                    trangThai: 'CHO_DUYET',
                    maNV: { not: currentUser.sub },
                    nhanVien: { vaiTro: 'EMPLOYEE' },
                }
                : {
                    trangThai: 'CHO_DUYET',
                    maNV: { not: currentUser.sub },
                    nhanVien: { vaiTro: { in: ['MANAGER', 'HR'] } },
                };
        const requests = await prisma_1.default.don.findMany({
            where,
            select: {
                maDon: true,
                maNV: true,
                loai: true,
                trangThai: true,
                ngayGui: true,
                ngayDuyet: true,
                nhanVien: { select: { ten: true } },
            },
            orderBy: { ngayGui: 'desc' },
            take: 30,
        });
        return requests.map((request) => ({
            ...request,
            tenNV: request.nhanVien.ten,
        }));
    }
    const requests = await prisma_1.default.don.findMany({
        where: {
            maNV: currentUser.sub,
            trangThai: { in: ['DA_DUYET', 'TU_CHOI'] },
        },
        select: {
            maDon: true,
            maNV: true,
            loai: true,
            trangThai: true,
            ngayGui: true,
            ngayDuyet: true,
            nhanVien: { select: { ten: true } },
        },
        orderBy: [{ ngayDuyet: 'desc' }, { ngayGui: 'desc' }],
        take: 30,
    });
    return requests.map((request) => ({
        ...request,
        tenNV: request.nhanVien.ten,
    }));
};
const getNotifications = async (currentUser) => {
    const requests = await getVisibleRequests(currentUser);
    const isManagementRole = currentUser.roles.some((role) => ['MANAGER', 'HR', 'DIRECTOR', 'ADMIN'].includes(role));
    return requests.map(isManagementRole ? mapManagerNotification : mapEmployeeNotification);
};
exports.getNotifications = getNotifications;
