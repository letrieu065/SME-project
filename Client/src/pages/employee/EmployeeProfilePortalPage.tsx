import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { Modal } from '../../components/common/Modal';
import { employeePortalService } from '../../services/employeePortalService';
import type { AsyncStatus } from '../../types/common';
import type { PersonalEmployeeProfile } from '../../types/employeePortal';

interface EmployeeProfilePortalPageProps {
  section: 'personal' | 'work' | 'contract' | 'leave' | 'security';
  onLogout: () => Promise<void>;
}

export function EmployeeProfilePortalPage({
  section,
  onLogout,
}: EmployeeProfilePortalPageProps) {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<PersonalEmployeeProfile | null>(null);
  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');

  const [isLogoutOpen, setIsLogoutOpen] = useState<boolean>(false);
  const [isContactOpen, setIsContactOpen] = useState<boolean>(false);
  const [phoneInput, setPhoneInput] = useState<string>('');
  const [addressInput, setAddressInput] = useState<string>('');

  // Security password form
  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [pwError, setPwError] = useState<string>('');
  const [pwSuccess, setPwSuccess] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const loadProfile = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const data = await employeePortalService.getMyProfile();
      setProfile(data);
      setPhoneInput(data.phone);
      setAddressInput(data.address);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể tải hồ sơ cá nhân.',
      );
    }
  }, []);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleSaveContact = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const updated = await employeePortalService.updateMyContact({
        phone: phoneInput,
        address: addressInput,
      });
      setProfile(updated);
      setIsContactOpen(false);
      setToastMessage('Đã cập nhật thông tin liên hệ.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChangePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');
    if (!currentPassword) {
      setPwError('Vui lòng nhập mật khẩu hiện tại.');
      return;
    }
    if (newPassword.length < 6) {
      setPwError('Mật khẩu mới phải có tối thiểu 6 ký tự.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError('Xác nhận mật khẩu mới không khớp.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await employeePortalService.changeMyPassword({
        currentPassword,
        newPassword,
      });
      setPwSuccess(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error) {
      setPwError(
        error instanceof Error ? error.message : 'Không thể đổi mật khẩu.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmLogout = async () => {
    setIsLogoutOpen(false);
    await onLogout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex flex-col gap-5">
      {toastMessage ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[10px] border border-[#49a5c1]/30 bg-[#e6faff] px-4 py-2.5 text-[14px] font-medium text-[#247b95]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      ) : null}

      {status === 'loading' ? (
        <LoadingState variant="page" label="Đang tải thông tin cá nhân..." />
      ) : status === 'error' || !profile ? (
        <ErrorState
          title="Không thể tải hồ sơ cá nhân"
          message={errorMessage}
          onRetry={loadProfile}
        />
      ) : (
        <>
          {section === 'personal' ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-[28px] font-bold text-[#243447]">
                    Hồ sơ cá nhân
                  </h1>
                  <p className="mt-1 text-[14px] text-[#526478]">
                    Thông tin cá nhân do bộ phận Nhân sự quản lý
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsLogoutOpen(true)}
                  className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
                >
                  Đăng xuất
                </button>
              </div>

              <div className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#e6f3f7] text-[20px] font-bold text-[#247b95]">
                      {profile.initials}
                    </div>
                    <div>
                      <h2 className="text-[20px] font-bold text-[#243447]">
                        {profile.fullName}
                      </h2>
                      <p className="text-[14px] text-[#526478]">
                        {profile.code} · Phòng {profile.department}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#e6f3f7] px-3 py-1 text-[12px] font-medium text-[#247b95]">
                    Đang làm việc
                  </span>
                </div>

                <div className="mt-6 space-y-6 text-[14px]">
                  <div>
                    <h3 className="mb-3 text-[16px] font-bold text-[#243447]">
                      Thông tin cơ bản
                    </h3>
                    <div className="grid grid-cols-1 gap-y-3 sm:grid-cols-2">
                      <div className="flex gap-8">
                        <span className="w-28 text-[#526478]">Họ và tên</span>
                        <span className="font-medium">{profile.fullName}</span>
                      </div>
                      <div className="flex gap-8">
                        <span className="w-28 text-[#526478]">Mã nhân viên</span>
                        <span className="font-medium">{profile.code}</span>
                      </div>
                      <div className="flex gap-8">
                        <span className="w-28 text-[#526478]">Ngày sinh</span>
                        <span>{profile.dateOfBirth || 'Chưa cập nhật'}</span>
                      </div>
                      <div className="flex gap-8">
                        <span className="w-28 text-[#526478]">Giới tính</span>
                        <span>{profile.gender}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-[16px] font-bold text-[#243447]">
                        Thông tin liên hệ
                      </h3>
                      <button
                        type="button"
                        onClick={() => setIsContactOpen(true)}
                        className="cursor-pointer text-[13px] font-medium text-[#247b95] hover:underline"
                      >
                        Cập nhật liên hệ
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-y-3 sm:grid-cols-2">
                      <div className="flex gap-8">
                        <span className="w-28 text-[#526478]">Email</span>
                        <span>{profile.email}</span>
                      </div>
                      <div className="flex gap-8">
                        <span className="w-28 text-[#526478]">Số điện thoại</span>
                        <span>{profile.phone}</span>
                      </div>
                      <div className="flex gap-8 sm:col-span-2">
                        <span className="w-28 text-[#526478]">Địa chỉ</span>
                        <span>{profile.address || 'Chưa cập nhật'}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="mb-3 text-[16px] font-bold text-[#243447]">
                      Giấy tờ cá nhân
                    </h3>
                    <div className="flex gap-8">
                      <span className="w-28 text-[#526478]">CCCD</span>
                      <span>{profile.citizenId || 'Chưa cập nhật'}</span>
                    </div>
                  </div>

                  <p className="text-[12px] text-[#526478]">
                    Liên hệ Nhân sự để cập nhật thông tin hồ sơ chính thức.
                  </p>
                </div>
              </div>
            </>
          ) : null}

          {section === 'work' ? (
            <>
              <div>
                <h1 className="text-[28px] font-bold text-[#243447]">
                  Thông tin công việc
                </h1>
                <p className="mt-1 text-[14px] text-[#526478]">
                  Vị trí công tác và phòng ban trực thuộc
                </p>
              </div>
              <div className="grid grid-cols-1 gap-y-4 rounded-[12px] bg-white p-6 text-[14px] shadow-[0_1px_2px_rgba(36,52,71,0.03)] sm:grid-cols-2">
                <div className="flex gap-8">
                  <span className="w-32 text-[#526478]">Phòng ban</span>
                  <span className="font-medium">{profile.department}</span>
                </div>
                <div className="flex gap-8">
                  <span className="w-32 text-[#526478]">Ngày vào làm</span>
                  <span>{profile.joinDate}</span>
                </div>
                <div className="flex gap-8">
                  <span className="w-32 text-[#526478]">Chức danh</span>
                  <span>{profile.jobTitle}</span>
                </div>
                <div className="flex gap-8">
                  <span className="w-32 text-[#526478]">Trạng thái</span>
                  <span className="font-medium text-[#15803d]">Đang làm việc</span>
                </div>
              </div>
            </>
          ) : null}

          {section === 'contract' ? (
            <>
              <div>
                <h1 className="text-[28px] font-bold text-[#243447]">
                  Hợp đồng của tôi
                </h1>
                <p className="mt-1 text-[14px] text-[#526478]">
                  Thông tin hợp đồng lao động hiện hành
                </p>
              </div>
              <div className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
                {profile.contracts.length === 0 ? (
                  <EmptyState
                    title="Chưa có hợp đồng"
                    description="Chưa có dữ liệu hợp đồng lao động."
                  />
                ) : (
                  <table className="w-full border-collapse text-left text-[14px]">
                    <thead>
                      <tr className="bg-[#f3f6f9] text-[13px] font-semibold text-[#526478]">
                        <th className="rounded-l-md px-4 py-3">Mã hợp đồng</th>
                        <th className="px-4 py-3">Loại hợp đồng</th>
                        <th className="px-4 py-3">Ngày bắt đầu</th>
                        <th className="px-4 py-3">Ngày kết thúc</th>
                        <th className="rounded-r-md px-4 py-3">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {profile.contracts.map((c) => (
                        <tr key={c.id} className="h-[52px]">
                          <td className="px-4 font-medium">{c.code}</td>
                          <td className="px-4">{c.type}</td>
                          <td className="px-4">{c.startDate}</td>
                          <td className="px-4">{c.endDate}</td>
                          <td className="px-4 font-semibold text-[#15803d]">
                            {c.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          ) : null}

          {section === 'leave' ? (
            <>
              <div>
                <h1 className="text-[28px] font-bold text-[#243447]">Phép năm</h1>
                <p className="mt-1 text-[14px] text-[#526478]">
                  Theo dõi quỹ ngày nghỉ phép năm của bạn
                </p>
              </div>
              <div className="rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
                <div className="max-w-[280px] rounded-[10px] bg-[#f5f7fa] p-5">
                  <p className="text-[13px] text-[#526478]">
                    Số ngày phép năm còn lại
                  </p>
                  <p className="mt-2 text-[28px] font-bold text-[#247b95]">
                    {profile.remainingLeaveDays} ngày
                  </p>
                  <p className="mt-1.5 text-[12px] text-[#526478]">
                    Áp dụng cho năm tài chính 2026
                  </p>
                </div>
              </div>
            </>
          ) : null}

          {section === 'security' ? (
            <>
              <div>
                <h1 className="text-[28px] font-bold text-[#243447]">
                  Bảo mật tài khoản
                </h1>
                <p className="mt-1 text-[14px] text-[#526478]">
                  Đổi mật khẩu đăng nhập để bảo vệ tài khoản cá nhân
                </p>
              </div>

              <form
                onSubmit={handleChangePassword}
                className="max-w-[520px] space-y-4 rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]"
              >
                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold">
                    Mật khẩu hiện tại *
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold">
                    Mật khẩu mới *
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold">
                    Xác nhận mật khẩu mới *
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px]"
                  />
                </div>

                {pwError ? (
                  <div className="flex items-center gap-2 rounded-lg bg-[#dc5252]/10 p-3 text-[13px] text-[#dc5252]">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{pwError}</span>
                  </div>
                ) : null}

                {pwSuccess ? (
                  <div className="flex items-center gap-2 rounded-lg bg-[#dcfce7] p-3 text-[13px] font-medium text-[#15803d]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{pwSuccess}</span>
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f] disabled:opacity-70"
                >
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  <span>Cập nhật mật khẩu</span>
                </button>
              </form>
            </>
          ) : null}

          {/* Contact Modal */}
          <Modal
            isOpen={isContactOpen}
            onClose={() => setIsContactOpen(false)}
            title="Cập nhật thông tin liên hệ"
            maxWidthClass="max-w-[460px]"
            footer={
              <>
                <button
                  type="button"
                  onClick={() => setIsContactOpen(false)}
                  className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] px-4 text-[14px]"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  form="emp-contact-form"
                  disabled={isSubmitting}
                  className="h-10 cursor-pointer rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white"
                >
                  Lưu
                </button>
              </>
            }
          >
            <form
              id="emp-contact-form"
              onSubmit={handleSaveContact}
              className="space-y-3 pb-3"
            >
              <div>
                <label className="mb-1 block text-[13px] font-semibold">
                  Số điện thoại
                </label>
                <input
                  type="text"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="h-10 w-full rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-semibold">
                  Địa chỉ
                </label>
                <input
                  type="text"
                  value={addressInput}
                  onChange={(e) => setAddressInput(e.target.value)}
                  className="h-10 w-full rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
                />
              </div>
            </form>
          </Modal>

          {/* Logout Modal */}
          <Modal
            isOpen={isLogoutOpen}
            onClose={() => setIsLogoutOpen(false)}
            title="Xác nhận đăng xuất"
            maxWidthClass="max-w-[420px]"
            footer={
              <>
                <button
                  type="button"
                  onClick={() => setIsLogoutOpen(false)}
                  className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] px-4 text-[14px]"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleConfirmLogout}
                  className="h-10 cursor-pointer rounded-[8px] bg-[#dc5252] px-5 text-[14px] font-semibold text-white"
                >
                  Đăng xuất
                </button>
              </>
            }
          >
            <p className="pb-3 text-[14px] text-[#526478]">
              Bạn có chắc chắn muốn đăng xuất khỏi cổng thông tin nhân viên?
            </p>
          </Modal>
        </>
      )}
    </div>
  );
}
