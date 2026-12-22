"use strict";
/**
 * @file request.validation.ts
 * @description Xác thực dữ liệu nộp đơn và duyệt đơn
 * @module features/request/validation
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateReviewRequest = exports.validateCreateRequest = void 0;
const VALID_REQUEST_TYPES = [
    'NGHI_PHEP_NAM',
    'NGHI_OM',
    'XIN_DI_MUON_VE_SOM',
    'LAM_THEM_GIO_OT',
    'GIAI_TRINH_QUEN_CHAM_CONG',
];
const VALID_LEAVE_SHIFTS = ['CA_NGAY', 'BUOI_SANG', 'BUOI_CHIEU'];
const validateCreateRequest = (data, file) => {
    const errors = [];
    if (!data || typeof data !== 'object') {
        return {
            isValid: false,
            errors: [{ field: 'body', message: 'Dữ liệu đầu vào không hợp lệ' }],
        };
    }
    const loai = typeof data.loai === 'string' ? data.loai.trim() : undefined;
    if (!loai || !VALID_REQUEST_TYPES.includes(loai)) {
        errors.push({ field: 'loai', message: 'Loại đơn không hợp lệ' });
    }
    const ngayBatDau = typeof data.ngayBatDau === 'string' ? data.ngayBatDau.trim() : '';
    const ngayKetThuc = typeof data.ngayKetThuc === 'string' ? data.ngayKetThuc.trim() : '';
    const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
    const isValidStart = DATE_REGEX.test(ngayBatDau) && !Number.isNaN(Date.parse(ngayBatDau));
    const isValidEnd = DATE_REGEX.test(ngayKetThuc) && !Number.isNaN(Date.parse(ngayKetThuc));
    if (!isValidStart) {
        errors.push({ field: 'ngayBatDau', message: 'Ngày bắt đầu không hợp lệ (định dạng YYYY-MM-DD)' });
    }
    if (!isValidEnd) {
        errors.push({ field: 'ngayKetThuc', message: 'Ngày kết thúc không hợp lệ (định dạng YYYY-MM-DD)' });
    }
    if (isValidStart && isValidEnd && Date.parse(ngayKetThuc) < Date.parse(ngayBatDau)) {
        errors.push({ field: 'ngayKetThuc', message: 'Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu' });
    }
    const buoiNghi = data.buoiNghi !== undefined ? String(data.buoiNghi).trim() : 'CA_NGAY';
    if (!VALID_LEAVE_SHIFTS.includes(buoiNghi)) {
        errors.push({ field: 'buoiNghi', message: 'Buổi nghỉ không hợp lệ (CA_NGAY, BUOI_SANG, BUOI_CHIEU)' });
    }
    const lyDo = typeof data.lyDo === 'string' ? data.lyDo.trim() : '';
    if (!lyDo) {
        errors.push({ field: 'lyDo', message: 'Lý do làm đơn là trường bắt buộc' });
    }
    if (loai === 'NGHI_OM' && !file) {
        errors.push({ field: 'anhMinhChung', message: 'Đơn nghỉ ốm bắt buộc phải đính kèm ảnh/tệp minh chứng' });
    }
    const maChamCong = typeof data.maChamCong === 'string' ? data.maChamCong.trim() : undefined;
    if (maChamCong !== undefined && (maChamCong.length === 0 || maChamCong.length > 30)) {
        errors.push({ field: 'maChamCong', message: 'Mã chấm công không hợp lệ' });
    }
    if (loai === 'GIAI_TRINH_QUEN_CHAM_CONG' && !maChamCong) {
        errors.push({ field: 'maChamCong', message: 'Đơn giải trình phải chọn đúng mã chấm công cần sửa' });
    }
    let soGioOT;
    if (loai === 'LAM_THEM_GIO_OT') {
        const parsedOT = Number(data.soGioOT);
        if (!Number.isFinite(parsedOT) || parsedOT <= 0) {
            errors.push({ field: 'soGioOT', message: 'Số giờ làm thêm (OT) phải lớn hơn 0' });
        }
        else {
            soGioOT = parsedOT;
        }
    }
    if (errors.length > 0) {
        return { isValid: false, errors };
    }
    return {
        isValid: true,
        sanitizedData: {
            loai: loai,
            ngayBatDau,
            ngayKetThuc,
            buoiNghi,
            lyDo,
            soGioOT,
            isEmergency: data.isEmergency === true || data.isEmergency === 'true',
            maChamCong,
        },
        errors: [],
    };
};
exports.validateCreateRequest = validateCreateRequest;
const validateReviewRequest = (data) => {
    const errors = [];
    if (!data || typeof data !== 'object') {
        return {
            isValid: false,
            errors: [{ field: 'body', message: 'Dữ liệu đầu vào không hợp lệ' }],
        };
    }
    const action = data.action;
    if (action !== 'APPROVE' && action !== 'REJECT') {
        errors.push({ field: 'action', message: 'Hành động phải là APPROVE hoặc REJECT' });
    }
    const lyDoTuChoi = typeof data.lyDoTuChoi === 'string' ? data.lyDoTuChoi.trim() : undefined;
    if (action === 'REJECT' && !lyDoTuChoi) {
        errors.push({ field: 'lyDoTuChoi', message: 'Bắt buộc nhập lý do từ chối khi từ chối đơn' });
    }
    if (errors.length > 0) {
        return { isValid: false, errors };
    }
    return {
        isValid: true,
        sanitizedData: {
            action,
            lyDoTuChoi,
        },
        errors: [],
    };
};
exports.validateReviewRequest = validateReviewRequest;
