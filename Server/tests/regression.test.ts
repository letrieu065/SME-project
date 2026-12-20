import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { MAX_FILE_SIZE_BYTES, PROOF_FILE_FIELD, validateProofFile } from '../src/middleware/upload.middleware';
import { validateCreateRequest } from '../src/features/request/request.validation';
import { assertPublishablePayrollStatuses, calculatePayrollAmounts, normalizeKiLuong } from '../src/features/payroll/payroll.service';
import { validateCreateContract, validateUpdateContract } from '../src/features/contract/contract.validation';

describe('BUG-001 - upload minh chứng', () => {
  it('accepts supported images and uses fileMinhChung', () => {
    assert.equal(PROOF_FILE_FIELD, 'fileMinhChung');
    assert.equal(validateProofFile({ originalname: 'proof.jpg', mimetype: 'image/jpeg', size: 1024, buffer: Buffer.alloc(0) }), undefined);
  });

  it('rejects fake MIME, oversized files, and the old field name', () => {
    assert.match(validateProofFile({ originalname: 'proof.jpg', mimetype: 'application/pdf', size: 1024, buffer: Buffer.alloc(0) }) ?? '', /không hợp lệ/i);
    assert.match(validateProofFile({ originalname: 'proof.jpg', mimetype: 'image/jpeg', size: MAX_FILE_SIZE_BYTES + 1, buffer: Buffer.alloc(0) }) ?? '', /5 ?MB/i);
    assert.notEqual(PROOF_FILE_FIELD, 'anhMinhChung');
  });
});

describe('BUG-002 - liên kết chấm công trong đơn giải trình', () => {
  const base = { loai: 'GIAI_TRINH_QUEN_CHAM_CONG', ngayBatDau: '2026-12-12', ngayKetThuc: '2026-12-12', buoiNghi: 'CA_NGAY', lyDo: 'Quên check-out' };

  it('requires maChamCong and preserves the selected id', () => {
    const valid = validateCreateRequest({ ...base, maChamCong: 'CC-20261212-NV003' });
    assert.equal(valid.isValid, true);
    assert.equal(valid.sanitizedData?.maChamCong, 'CC-20261212-NV003');
    const invalid = validateCreateRequest(base);
    assert.equal(invalid.isValid, false);
    assert.ok(invalid.errors.some((error) => error.field === 'maChamCong'));
  });
});

describe('BUG-003 - state machine publish payroll', () => {
  it('allows only NHAP and rejects published or self-approved rows', () => {
    assert.doesNotThrow(() => assertPublishablePayrollStatuses([{ maNV: 'NV001', trangThai: 'NHAP' }, { maNV: 'NV002', trangThai: 'NHAP' }], 'NV010'));
    assert.throws(() => assertPublishablePayrollStatuses([{ maNV: 'NV001', trangThai: 'DA_CHI_TRA' }], 'NV010'), (error: { statusCode?: number }) => error.statusCode === 409);
    assert.throws(() => assertPublishablePayrollStatuses([{ maNV: 'NV001', trangThai: 'DA_DUYET' }], 'NV010'), (error: { statusCode?: number }) => error.statusCode === 409);
    assert.throws(() => assertPublishablePayrollStatuses([{ maNV: 'NV001', trangThai: 'NHAP' }], 'NV001'), (error: { statusCode?: number }) => error.statusCode === 409);
  });

  it('accepts only YYYY-MM period keys', () => {
    assert.deepEqual(normalizeKiLuong('2026-10'), { kiLuong: '2026-10', thang: 10, nam: 2026 });
    assert.throws(() => normalizeKiLuong('10-2026'), (error: { statusCode?: number }) => error.statusCode === 400);
  });
});

describe('BUG-004 - system config payroll calculation', () => {
  const input = { luongCoBan: 10_000_000, phuCap: 1_000_000, congChuan: 20, tongSoCong: 20, tongGioOT: 0, soNguoiPhuThuoc: 1 };

  it('changes deductions and net salary when configuration changes', () => {
    const defaultConfig = calculatePayrollAmounts(input, { tyLeBaoHiemBatBuoc: 0.1, mucGiamTruBanThan: 10_000_000, mucGiamTruPhuThuoc: 4_000_000, heSoLuongOT: 1.5 });
    const changedConfig = calculatePayrollAmounts(input, { tyLeBaoHiemBatBuoc: 0.2, mucGiamTruBanThan: 0, mucGiamTruPhuThuoc: 0, heSoLuongOT: 1.5 });
    assert.equal(defaultConfig.baoHiem, 1_000_000);
    assert.equal(defaultConfig.giamTruGiaCanh, 14_000_000);
    assert.equal(changedConfig.baoHiem, 2_000_000);
    assert.equal(changedConfig.thuNhapTinhThue, 9_000_000);
    assert.notEqual(defaultConfig.luongThucNhan, changedConfig.luongThucNhan);
  });
});

describe('BUG-007 - lương cơ bản hợp đồng', () => {
  const base = { maHopDong: 'HD-TEST', maNV: 'NV-TEST', loai: 'XAC_DINH_THOI_HAN', ngayBatDau: '2026-01-01', phuCap: 0 };

  it('rejects zero and negative base salary', () => {
    assert.equal(validateCreateContract({ ...base, luongCoBan: 0 }).isValid, false);
    assert.equal(validateCreateContract({ ...base, luongCoBan: -1 }).isValid, false);
    assert.equal(validateCreateContract({ ...base, luongCoBan: 1 }).isValid, true);
    assert.equal(validateUpdateContract({ luongCoBan: 0 }).isValid, false);
  });
});
