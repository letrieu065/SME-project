import { AlertCircle, ChevronDown, Loader2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  DEPARTMENT_OPTIONS,
  JOB_TITLE_OPTIONS,
  ROLE_OPTIONS,
} from '../../data/employeesMock';
import type { CreateEmployeePayload, EmployeeGender, EmployeeRole } from '../../types/employee';
import { Modal } from '../common/Modal';

interface CreateEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateEmployeePayload) => Promise<void>;
}

export function CreateEmployeeModal({
  isOpen,
  onClose,
  onSubmit,
}: CreateEmployeeModalProps) {
  const [fullName, setFullName] = useState<string>('');
  const [code, setCode] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [role, setRole] = useState<EmployeeRole | ''>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [department, setDepartment] = useState<string>('');
  const [jobTitle, setJobTitle] = useState<string>('Nhân viên');
  const [joinDate, setJoinDate] = useState<string>('');
  const [citizenId, setCitizenId] = useState<string>('');
  const [dateOfBirth, setDateOfBirth] = useState<string>('');
  const [gender, setGender] = useState<EmployeeGender>('Nam');
  const [address, setAddress] = useState<string>('');
  const [dependentsCount, setDependentsCount] = useState<string>('0');

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setFullName('');
      setCode('');
      setEmail('');
      setPhone('');
      setRole('');
      setPassword('');
      setConfirmPassword('');
      setDepartment('');
      setJobTitle('Nhân viên');
      setJoinDate('');
      setCitizenId('');
      setDateOfBirth('');
      setGender('Nam');
      setAddress('');
      setDependentsCount('0');
      setErrorMessage('');
      setIsSubmitting(false);
    }
  }, [isOpen]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');

    if (!fullName.trim()) {
      setErrorMessage('Vui lòng nhập họ và tên.');
      return;
    }
    if (!code.trim()) {
      setErrorMessage('Vui lòng nhập mã nhân viên.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Vui lòng nhập email hợp lệ.');
      return;
    }
    if (!phone.trim()) {
      setErrorMessage('Vui lòng nhập số điện thoại.');
      return;
    }
    if (!/^\d{12}$/.test(citizenId.trim())) {
      setErrorMessage('CCCD phải gồm đúng 12 chữ số.');
      return;
    }
    if (!dateOfBirth.trim()) {
      setErrorMessage('Vui lòng nhập ngày sinh.');
      return;
    }
    if (!address.trim()) {
      setErrorMessage('Vui lòng nhập địa chỉ.');
      return;
    }
    if (!role) {
      setErrorMessage('Vui lòng chọn vai trò.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Mật khẩu khởi tạo phải có tối thiểu 6 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Xác nhận mật khẩu không khớp.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        fullName: fullName.trim(),
        code: code.trim(),
        email: email.trim(),
        phone: phone.trim(),
        role,
        password,
        department: department || 'Nhân sự',
        jobTitle: jobTitle || 'Nhân viên',
        joinDate: joinDate.trim() || new Date().toLocaleDateString('vi-VN'),
        citizenId: citizenId.trim(),
        dateOfBirth: dateOfBirth.trim(),
        gender,
        address: address.trim(),
        dependentsCount: Math.max(0, Number.parseInt(dependentsCount, 10) || 0),
      });
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể tạo nhân viên.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tạo nhân viên"
      subtitle="Khai báo thông tin hồ sơ nhân viên mới"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447] transition-colors hover:bg-slate-50 disabled:opacity-60"
          >
            Hủy
          </button>
          <button
            type="submit"
            form="create-employee-form"
            disabled={isSubmitting}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1e687f] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>Tạo nhân viên</span>
          </button>
        </>
      }
    >
      <form
        id="create-employee-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4 pb-3"
      >
        {/* Basic Info */}
        <div>
          <label
            htmlFor="emp-fullname"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Họ và tên <span className="text-[#dc5252]">*</span>
          </label>
          <input
            id="emp-fullname"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nhập họ và tên"
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="emp-code"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Mã nhân viên <span className="text-[#dc5252]">*</span>
          </label>
          <input
            id="emp-code"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="NV000"
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="emp-email"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Email <span className="text-[#dc5252]">*</span>
          </label>
          <input
            id="emp-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Nhập email"
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="emp-phone"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Số điện thoại <span className="text-[#dc5252]">*</span>
          </label>
          <input
            id="emp-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Nhập số điện thoại"
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>

        {/* Account Info Section */}
        <p className="pt-2 text-[12px] font-bold uppercase tracking-wide text-[#247b95]">
          THÔNG TIN TÀI KHOẢN
        </p>

        <div>
          <label
            htmlFor="emp-role"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Vai trò <span className="text-[#dc5252]">*</span>
          </label>
          <div className="relative">
            <select
              id="emp-role"
              value={role}
              onChange={(e) => setRole(e.target.value as EmployeeRole | '')}
              className="h-[42px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            >
              <option value="">Chọn vai trò</option>
              {ROLE_OPTIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
          </div>
        </div>

        <div>
          <label
            htmlFor="emp-password"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Mật khẩu khởi tạo <span className="text-[#dc5252]">*</span>
          </label>
          <input
            id="emp-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nhập mật khẩu"
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="emp-confirm-password"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Xác nhận mật khẩu <span className="text-[#dc5252]">*</span>
          </label>
          <input
            id="emp-confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Nhập lại mật khẩu"
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>

        <div className="rounded-[8px] bg-[#e6f3f7] px-3.5 py-2.5 text-[13px] text-[#247b95]">
          Đăng nhập bằng số điện thoại và mật khẩu.
        </div>

        {/* Supplementary Profile Section */}
        <p className="pt-2 text-[12px] font-bold uppercase tracking-wide text-[#247b95]">
          THÔNG TIN HỒ SƠ BỔ SUNG
        </p>

        <div>
          <label
            htmlFor="emp-dept"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Phòng ban
          </label>
          <div className="relative">
            <select
              id="emp-dept"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="h-[42px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            >
              <option value="">Chọn phòng ban</option>
              {DEPARTMENT_OPTIONS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="emp-title"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Chức danh
            </label>
            <div className="relative">
              <select
                id="emp-title"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="h-[42px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
              >
                {JOB_TITLE_OPTIONS.map((title) => (
                  <option key={title} value={title}>
                    {title}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
            </div>
          </div>

          <div>
            <label
              htmlFor="emp-join-date"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Ngày vào làm
            </label>
            <input
              id="emp-join-date"
              type="text"
              value={joinDate}
              onChange={(e) => setJoinDate(e.target.value)}
              placeholder="DD/MM/YYYY"
              className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="emp-cccd"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Số CCCD (12 số) <span className="text-[#dc5252]">*</span>
            </label>
            <input
              id="emp-cccd"
              type="text"
              value={citizenId}
              onChange={(e) => setCitizenId(e.target.value)}
              placeholder="079098001234"
              maxLength={12}
              className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="emp-dob"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Ngày sinh <span className="text-[#dc5252]">*</span>
            </label>
            <input
              id="emp-dob"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
              className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="emp-gender"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Giới tính <span className="text-[#dc5252]">*</span>
            </label>
            <div className="relative">
              <select
                id="emp-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value as EmployeeGender)}
                className="h-[42px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
              >
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
                <option value="Khác">Khác</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
            </div>
          </div>

          <div>
            <label
              htmlFor="emp-dependents"
              className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
            >
              Số người phụ thuộc
            </label>
            <input
              id="emp-dependents"
              type="number"
              min={0}
              value={dependentsCount}
              onChange={(e) => setDependentsCount(e.target.value)}
              className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="emp-address"
            className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
          >
            Địa chỉ <span className="text-[#dc5252]">*</span>
          </label>
          <input
            id="emp-address"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Nhập địa chỉ thường trú / liên hệ"
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg bg-[#dc5252]/10 px-3.5 py-2.5 text-[13px] text-[#dc5252]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        ) : null}
      </form>
    </Modal>
  );
}
