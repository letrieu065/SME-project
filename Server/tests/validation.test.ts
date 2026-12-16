import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateLoginInput,
  validateForgotPasswordInput,
  validateResetPasswordInput,
  validateChangePasswordInput,
} from '../src/features/auth/auth.validation';
import {
  validateCreateEmployee,
  validateUpdateMyProfile,
} from '../src/features/employee/employee.validation';

describe('Auth Validation', () => {
  it('accepts valid login input and normalizes email', () => {
    const res = validateLoginInput({ email: '  User@Example.COM ', password: 'Secret123' });
    assert.equal(res.isValid, true);
    assert.equal(res.sanitizedData?.email, 'user@example.com');
  });

  it('rejects null/undefined/empty login input', () => {
    assert.equal(validateLoginInput(null).isValid, false);
    assert.equal(validateLoginInput(undefined).isValid, false);
    assert.equal(validateLoginInput({ email: '', password: '' }).isValid, false);
  });

  it('rejects invalid email and weak password in resetPassword', () => {
    const res = validateResetPasswordInput({
      email: 'not-an-email',
      otp: '12345',
      newPassword: 'weak',
      confirmPassword: 'different',
    });
    assert.equal(res.isValid, false);
    assert.ok(res.errors.length >= 3);
  });

  it('rejects same currentPassword and newPassword in changePassword', () => {
    const res = validateChangePasswordInput({
      currentPassword: 'Password123',
      newPassword: 'Password123',
    });
    assert.equal(res.isValid, false);
    assert.ok(res.errors.some((e) => e.field === 'newPassword'));
  });

  it('accepts valid forgotPassword email', () => {
    const res = validateForgotPasswordInput({ email: 'admin@ptit.edu.vn' });
    assert.equal(res.isValid, true);
  });
});

describe('Employee Validation', () => {
  const validEmployee = {
    maNV: 'NV001',
    ten: 'Nguyễn Văn A',
    cccd: '012345678901',
    mail: 'nva@ptit.edu.vn',
    diaChi: 'Hà Nội',
    gioiTinh: 'NAM',
    ngaySinh: '1995-05-20',
    soDienThoai: '0912345678',
    ngayVaoLam: '2023-01-10',
    maPB: 'PB01',
    soPhepNamConLai: 12,
    soNguoiPhuThuoc: 1,
    roles: ['EMPLOYEE'],
  };

  it('accepts valid employee creation payload', () => {
    const res = validateCreateEmployee(validEmployee);
    assert.equal(res.isValid, true);
    assert.equal(res.sanitizedData?.mail, 'nva@ptit.edu.vn');
  });

  it('rejects null/non-object payload', () => {
    assert.equal(validateCreateEmployee(null).isValid, false);
    assert.equal(validateCreateEmployee('invalid').isValid, false);
  });

  it('rejects negative soPhepNamConLai and non-integer soNguoiPhuThuoc', () => {
    const res = validateCreateEmployee({
      ...validEmployee,
      soPhepNamConLai: -1,
      soNguoiPhuThuoc: 1.5,
    });
    assert.equal(res.isValid, false);
    assert.ok(res.errors.some((e) => e.field === 'soPhepNamConLai'));
    assert.ok(res.errors.some((e) => e.field === 'soNguoiPhuThuoc'));
  });

  it('rejects invalid CCCD, phone, and roles', () => {
    const res = validateCreateEmployee({
      ...validEmployee,
      cccd: '123',
      soDienThoai: '0123456789',
      roles: ['SUPER_HACKER'],
    });
    assert.equal(res.isValid, false);
    assert.ok(res.errors.some((e) => e.field === 'cccd'));
    assert.ok(res.errors.some((e) => e.field === 'soDienThoai'));
    assert.ok(res.errors.some((e) => e.field === 'roles'));
  });

  it('blocks privilege escalation fields in validateUpdateMyProfile', () => {
    const res = validateUpdateMyProfile({
      diaChi: 'TP HCM',
      roles: ['ADMIN'],
      luongCoBan: 999999999,
    });
    assert.equal(res.isValid, true);
    assert.equal((res.sanitizedData as any).roles, undefined);
    assert.equal((res.sanitizedData as any).luongCoBan, undefined);
    assert.equal(res.sanitizedData?.diaChi, 'TP HCM');
  });
});
