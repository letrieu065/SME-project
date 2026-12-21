import { AlertCircle, ChevronDown, Loader2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  DEPARTMENT_OPTIONS,
  JOB_TITLE_OPTIONS,
  ROLE_OPTIONS,
  STATUS_OPTIONS,
} from '../../data/employeesMock';
import type {
  EmployeeGender,
  EmployeeProfileSection,
  EmployeeRecord,
  EmployeeRole,
  EmployeeStatus,
  UpdateEmployeePayload,
} from '../../types/employee';
import type { PortalRole } from '../../types/auth';
import { Modal } from '../common/Modal';

interface EditEmployeeModalProps {
  isOpen: boolean;
  employee: EmployeeRecord | null;
  section: EmployeeProfileSection;
  currentRole: PortalRole;
  onClose: () => void;
  onSubmit: (employeeId: string, payload: UpdateEmployeePayload) => Promise<void>;
}

const SECTION_META: Record<
  EmployeeProfileSection,
  { title: string; subtitle: string }
> = {
  all: {
    title: 'Chỉnh sửa hồ sơ nhân viên',
    subtitle: 'Cập nhật đầy đủ thông tin cá nhân, liên hệ và công việc',
  },
  basic: {
    title: 'Sửa thông tin cơ bản',
    subtitle: 'Cập nhật họ tên, ngày sinh và giới tính',
  },
  contact: {
    title: 'Sửa thông tin liên hệ',
    subtitle: 'Cập nhật email, số điện thoại và địa chỉ liên lạc',
  },
  identity: {
    title: 'Sửa giấy tờ cá nhân',
    subtitle: 'Cập nhật số CCCD / CMND của nhân viên',
  },
  work: {
    title: 'Sửa thông tin công việc',
    subtitle: 'Cập nhật phòng ban, chức danh, vai trò và trạng thái',
  },
};

export function EditEmployeeModal({
  isOpen,
  employee,
  section,
  currentRole,
  onClose,
  onSubmit,
}: EditEmployeeModalProps) {
  const [fullName, setFullName] = useState<string>('');
  const [dateOfBirth, setDateOfBirth] = useState<string>('');
  const [gender, setGender] = useState<EmployeeGender>('Nam');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [citizenId, setCitizenId] = useState<string>('');
  const [department, setDepartment] = useState<string>('Nhân sự');
  const [jobTitle, setJobTitle] = useState<string>('Nhân viên');
  const [role, setRole] = useState<EmployeeRole>('Nhân viên');
  const [joinDate, setJoinDate] = useState<string>('');
  const [status, setStatus] = useState<EmployeeStatus>('active');

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (isOpen && employee) {
      setFullName(employee.fullName);
      setDateOfBirth(employee.dateOfBirth);
      setGender(employee.gender);
      setEmail(employee.email);
      setPhone(employee.phone);
      setAddress(employee.address);
      setCitizenId(employee.citizenId);
      setDepartment(employee.department);
      setJobTitle(employee.jobTitle);
      setRole(employee.role);
      setJoinDate(employee.joinDate);
      setStatus(employee.status);
      setErrorMessage('');
      setIsSubmitting(false);
    }
  }, [isOpen, employee]);

  if (!employee) return null;

  const showBasic = section === 'all' || section === 'basic';
  const showContact = section === 'all' || section === 'contact';
  const showIdentity = section === 'all' || section === 'identity';
  const showWork = section === 'all' || section === 'work';
  const availableRoles = currentRole === 'ADMIN'
    ? ROLE_OPTIONS
    : ROLE_OPTIONS.filter((item) =>
        item === 'Quản lý' || item === 'Nhân viên' || item === employee.role,
      );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');

    const payload: UpdateEmployeePayload = {};

    if (showBasic) {
      if (!fullName.trim()) {
        setErrorMessage('Họ và tên không được để trống.');
        return;
      }
      payload.fullName = fullName.trim();
      payload.dateOfBirth = dateOfBirth.trim();
      payload.gender = gender;
    }

    if (showContact) {
      if (!email.trim() || !email.includes('@')) {
        setErrorMessage('Vui lòng nhập email hợp lệ.');
        return;
      }
      if (!phone.trim()) {
        setErrorMessage('Vui lòng nhập số điện thoại.');
        return;
      }
      payload.email = email.trim();
      payload.phone = phone.trim();
      payload.address = address.trim();
    }

    if (showIdentity) {
      payload.citizenId = citizenId.trim();
    }

    if (showWork) {
      payload.department = department;
      payload.jobTitle = jobTitle;
      payload.role = role;
      payload.joinDate = joinDate.trim();
      payload.status = status;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(employee.id, payload);
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể cập nhật thông tin.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const meta = SECTION_META[section];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={meta.title}
      subtitle={`${employee.fullName} (${employee.code}) — ${meta.subtitle}`}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447] transition-colors hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="submit"
            form="edit-employee-form"
            disabled={isSubmitting}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1e687f] disabled:opacity-70"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>Lưu thay đổi</span>
          </button>
        </>
      }
    >
      <form
        id="edit-employee-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-4 pb-3"
      >
        {showBasic ? (
          <div className="flex flex-col gap-3">
            {section === 'all' ? (
              <p className="text-[12px] font-bold uppercase tracking-wide text-[#247b95]">
                Thông tin cơ bản
              </p>
            ) : null}

            <div>
              <label
                htmlFor="edit-fullname"
                className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
              >
                Họ và tên <span className="text-[#dc5252]">*</span>
              </label>
              <input
                id="edit-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="edit-dob"
                  className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
                >
                  Ngày sinh
                </label>
                <input
                  id="edit-dob"
                  type="text"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  placeholder="DD/MM/YYYY"
                  className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-gender"
                  className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
                >
                  Giới tính
                </label>
                <div className="relative">
                  <select
                    id="edit-gender"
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
            </div>
          </div>
        ) : null}

        {showContact ? (
          <div className="flex flex-col gap-3">
            {section === 'all' ? (
              <p className="pt-1 text-[12px] font-bold uppercase tracking-wide text-[#247b95]">
                Thông tin liên hệ
              </p>
            ) : null}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="edit-email"
                  className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
                >
                  Email <span className="text-[#dc5252]">*</span>
                </label>
                <input
                  id="edit-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-phone"
                  className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
                >
                  Số điện thoại <span className="text-[#dc5252]">*</span>
                </label>
                <input
                  id="edit-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="edit-address"
                className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
              >
                Địa chỉ
              </label>
              <input
                id="edit-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Nhập địa chỉ hiện tại"
                className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
              />
            </div>
          </div>
        ) : null}

        {showIdentity ? (
          <div className="flex flex-col gap-3">
            {section === 'all' ? (
              <p className="pt-1 text-[12px] font-bold uppercase tracking-wide text-[#247b95]">
                Giấy tờ cá nhân
              </p>
            ) : null}

            <div>
              <label
                htmlFor="edit-cccd"
                className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
              >
                CCCD / CMND
              </label>
              <input
                id="edit-cccd"
                type="text"
                value={citizenId}
                onChange={(e) => setCitizenId(e.target.value)}
                placeholder="Nhập số CCCD"
                className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] placeholder:text-[#8590a4] focus:border-[#49a5c1] focus:outline-none"
              />
            </div>
          </div>
        ) : null}

        {showWork ? (
          <div className="flex flex-col gap-3">
            {section === 'all' ? (
              <p className="pt-1 text-[12px] font-bold uppercase tracking-wide text-[#247b95]">
                Thông tin công việc
              </p>
            ) : null}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="edit-dept"
                  className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
                >
                  Phòng ban
                </label>
                <div className="relative">
                  <select
                    id="edit-dept"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="h-[42px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
                  >
                    {DEPARTMENT_OPTIONS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-title"
                  className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
                >
                  Chức danh
                </label>
                <div className="relative">
                  <select
                    id="edit-title"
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
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="edit-role"
                  className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
                >
                  Vai trò
                </label>
                <div className="relative">
                  <select
                    id="edit-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as EmployeeRole)}
                    className="h-[42px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
                  >
                    {availableRoles.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="edit-join-date"
                  className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
                >
                  Ngày vào làm
                </label>
                <input
                  id="edit-join-date"
                  type="text"
                  value={joinDate}
                  onChange={(e) => setJoinDate(e.target.value)}
                  placeholder="DD/MM/YYYY"
                  className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-status"
                  className="mb-1.5 block text-[13px] font-semibold text-[#243447]"
                >
                  Trạng thái
                </label>
                <div className="relative">
                  <select
                    id="edit-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as EmployeeStatus)}
                    className="h-[42px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3.5 text-[14px] text-[#243447] focus:border-[#49a5c1] focus:outline-none"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
                </div>
              </div>
            </div>
          </div>
        ) : null}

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
