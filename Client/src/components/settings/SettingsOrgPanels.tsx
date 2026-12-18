import { AlertCircle, ChevronDown, Loader2, Plus, Search, User } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { ACCOUNT_ROLE_OPTIONS } from '../../data/accountsMock';
import type { AccountRole } from '../../types/account';
import type { AuthUser } from '../../types/auth';
import type {
  CompanyInfoSettings,
  DepartmentRecord,
  PermissionFeatureRow,
  PermissionLevel,
  PermissionModuleName,
  RoleSummaryItem,
} from '../../types/settings';
import { EmptyState } from '../common/EmptyState';
import { Modal } from '../common/Modal';

/* 1. Tài khoản của tôi (350:12007, 351:12674) */
interface AccountSettingsPanelProps {
  user: AuthUser;
  onChangePassword: (payload: {
    currentPassword: string;
    newPassword: string;
  }) => Promise<void>;
}

export function AccountSettingsPanel({
  user,
  onChangePassword,
}: AccountSettingsPanelProps) {
  const [isPwOpen, setIsPwOpen] = useState<boolean>(false);
  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleOpenModal = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setErrorMessage('');
    setIsPwOpen(true);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage('');
    if (!currentPassword) {
      setErrorMessage('Vui lòng nhập mật khẩu hiện tại.');
      return;
    }
    if (
      newPassword.length < 8 ||
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword)
    ) {
      setErrorMessage('Mật khẩu mới phải có ít nhất 8 ký tự, gồm chữ hoa, chữ thường và chữ số.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Xác nhận mật khẩu mới không khớp.');
      return;
    }
    setIsSubmitting(true);
    try {
      await onChangePassword({ currentPassword, newPassword });
      setIsPwOpen(false);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể đổi mật khẩu.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[24px] font-bold text-[#243447]">Tài khoản của tôi</h1>
        <p className="mt-1 text-[14px] text-[#526478]">
          Quản lý thông tin và bảo mật tài khoản
        </p>
      </div>

      <div className="rounded-[12px] border border-slate-100 p-5">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e6f3f7] text-[#247b95]">
            <User className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[16px] font-bold text-[#243447]">{user.fullName}</p>
            <p className="text-[13px] text-[#526478]">
              {user.roleLabel} · {user.id}
            </p>
          </div>
        </div>

        <div className="space-y-3 text-[14px]">
          <div className="flex justify-between">
            <span className="text-[#526478]">Họ và tên</span>
            <span className="font-medium text-[#243447]">{user.fullName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#526478]">Số điện thoại đăng nhập</span>
            <span className="text-[#243447]">{user.phone}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#526478]">Email công việc</span>
            <span className="text-[#243447]">{user.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#526478]">Tổ chức</span>
            <span className="text-[#243447]">{user.organization}</span>
          </div>
        </div>

        <p className="mt-4 text-[12px] text-[#526478]">
          Thông tin hồ sơ do bộ phận Nhân sự quản lý.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-slate-100 p-5">
        <div>
          <h3 className="text-[16px] font-bold text-[#243447]">Bảo mật tài khoản</h3>
          <p className="mt-2 text-[14px] font-medium text-[#243447]">
            Mật khẩu đăng nhập
          </p>
          <p className="text-[13px] text-[#526478]">
            Đổi mật khẩu để bảo vệ tài khoản của bạn.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenModal}
          className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
        >
          Đổi mật khẩu
        </button>
      </div>

      <Modal
        isOpen={isPwOpen}
        onClose={() => setIsPwOpen(false)}
        title="Đổi mật khẩu"
        subtitle="Thiết lập mật khẩu đăng nhập mới cho tài khoản của bạn"
        maxWidthClass="max-w-[460px]"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsPwOpen(false)}
              className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447]"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="my-change-pw-form"
              disabled={isSubmitting}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white disabled:opacity-70"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              <span>Xác nhận</span>
            </button>
          </>
        }
      >
        <form
          id="my-change-pw-form"
          onSubmit={handleSubmit}
          className="flex flex-col gap-3 pb-3"
        >
          <div>
            <label className="mb-1.5 block text-[13px] font-semibold text-[#243447]">
              Mật khẩu hiện tại *
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] focus:border-[#49a5c1] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-semibold text-[#243447]">
              Mật khẩu mới *
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] focus:border-[#49a5c1] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-semibold text-[#243447]">
              Xác nhận mật khẩu mới *
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] focus:border-[#49a5c1] focus:outline-none"
            />
          </div>
          {errorMessage ? (
            <p className="flex items-center gap-1.5 text-[13px] text-[#dc5252]">
              <AlertCircle className="h-4 w-4" />
              <span>{errorMessage}</span>
            </p>
          ) : null}
        </form>
      </Modal>
    </div>
  );
}

/* 2. Thông tin công ty (350:12114, 351:13306) */
interface CompanySettingsPanelProps {
  company: CompanyInfoSettings;
  onSave: (company: CompanyInfoSettings) => Promise<void>;
}

export function CompanySettingsPanel({
  company,
  onSave,
}: CompanySettingsPanelProps) {
  const [form, setForm] = useState<CompanyInfoSettings>(company);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    setForm(company);
  }, [company]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSave(form);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-bold text-[#243447]">
            Thông tin công ty
          </h1>
          <p className="mt-1 text-[14px] text-[#526478]">
            Cập nhật thông tin pháp nhân hiển thị trên hợp đồng và phiếu lương
          </p>
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f] disabled:opacity-70"
        >
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          <span>Lưu thay đổi</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-[12px] border border-slate-100 p-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-[13px] font-semibold text-[#243447]">
            Tên công ty
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-[#243447]">
            Mã số thuế
          </label>
          <input
            type="text"
            value={form.taxCode}
            onChange={(e) => setForm({ ...form, taxCode: e.target.value })}
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-[#243447]">
            Số điện thoại
          </label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-[#243447]">
            Email liên hệ
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-[#243447]">
            Website
          </label>
          <input
            type="text"
            value={form.website}
            onChange={(e) => setForm({ ...form, website: e.target.value })}
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-[13px] font-semibold text-[#243447]">
            Địa chỉ trụ sở
          </label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-[#243447]">
            Vĩ độ công ty (Latitude)
          </label>
          <input
            type="number"
            step="any"
            min={-90}
            max={90}
            value={form.viDoCongTy}
            onChange={(e) => setForm({ ...form, viDoCongTy: Number(e.target.value) })}
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold text-[#243447]">
            Kinh độ công ty (Longitude)
          </label>
          <input
            type="number"
            step="any"
            min={-180}
            max={180}
            value={form.kinhDoCongTy}
            onChange={(e) => setForm({ ...form, kinhDoCongTy: Number(e.target.value) })}
            className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px] focus:border-[#49a5c1] focus:outline-none"
          />
        </div>
      </div>
    </form>
  );
}

/* 3. Phòng ban (350:12224, 351:12754..12994, 352:13874) */
interface DepartmentsSettingsPanelProps {
  departments: DepartmentRecord[];
  onCreate: (payload: {
    code: string;
    name: string;
    managerName: string;
    description: string;
  }) => Promise<void>;
  onUpdate: (
    id: string,
    payload: {
      code: string;
      name: string;
      managerName: string;
      description: string;
    },
  ) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function DepartmentsSettingsPanel({
  departments,
  onCreate,
  onUpdate,
  onDelete,
}: DepartmentsSettingsPanelProps) {
  const [search, setSearch] = useState<string>('');
  const [detailTarget, setDetailTarget] = useState<DepartmentRecord | null>(null);
  const [formState, setFormState] = useState<{
    isOpen: boolean;
    mode: 'create' | 'edit';
    dept: DepartmentRecord | null;
  }>({ isOpen: false, mode: 'create', dept: null });
  const [deleteTarget, setDeleteTarget] = useState<DepartmentRecord | null>(null);

  const [code, setCode] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [managerName, setManagerName] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const openCreate = () => {
    setCode('');
    setName('');
    setManagerName('');
    setDescription('');
    setErrorMessage('');
    setFormState({ isOpen: true, mode: 'create', dept: null });
  };

  const openEdit = (dept: DepartmentRecord) => {
    setCode(dept.code);
    setName(dept.name);
    setManagerName(dept.managerName);
    setDescription(dept.description);
    setErrorMessage('');
    setFormState({ isOpen: true, mode: 'edit', dept });
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) {
      setErrorMessage('Vui lòng nhập mã và tên phòng ban.');
      return;
    }
    setIsSubmitting(true);
    setErrorMessage('');
    try {
      if (formState.mode === 'create') {
        await onCreate({ code, name, managerName, description });
      } else if (formState.dept) {
        await onUpdate(formState.dept.id, {
          code,
          name,
          managerName,
          description,
        });
      }
      setFormState({ isOpen: false, mode: 'create', dept: null });
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể lưu phòng ban.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsSubmitting(true);
    setErrorMessage('');
    try {
      await onDelete(deleteTarget.id);
      setDeleteTarget(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể xóa phòng ban.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const filtered = departments.filter((d) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.code.toLowerCase().includes(q) ||
      d.managerName.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-bold text-[#243447]">Phòng ban</h1>
          <p className="mt-1 text-[14px] text-[#526478]">
            Quản lý cơ cấu tổ chức và trưởng phòng
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-4 text-[14px] font-medium text-white hover:bg-[#1e687f]"
        >
          <Plus className="h-4 w-4" />
          <span>Thêm phòng ban</span>
        </button>
      </div>

      <div className="flex h-[40px] w-full max-w-[280px] items-center rounded-[8px] border border-[#dce3ea] bg-white px-3">
        <Search className="mr-2 h-4 w-4 shrink-0 text-[#526478]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm phòng ban, trưởng phòng..."
          className="w-full bg-transparent text-[14px] focus:outline-none"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Không tìm thấy phòng ban"
          description="Thử tìm kiếm với từ khóa khác hoặc thêm phòng ban mới."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="bg-[#f3f6f9] text-[13px] font-semibold text-[#526478]">
                <th className="rounded-l-md px-4 py-3">Mã PB</th>
                <th className="px-4 py-3">Tên phòng ban</th>
                <th className="px-4 py-3">Trưởng phòng</th>
                <th className="px-4 py-3">Số NV</th>
                <th className="px-4 py-3">Mô tả</th>
                <th className="rounded-r-md px-4 py-3 text-right">
                  <span className="sr-only">Chi tiết</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((dept) => (
                <tr key={dept.id} className="h-[54px] hover:bg-[#f5f7fa]/60">
                  <td className="px-4 font-medium">{dept.code}</td>
                  <td className="px-4">{dept.name}</td>
                  <td className="px-4">{dept.managerName}</td>
                  <td className="px-4">{dept.employeeCount}</td>
                  <td className="px-4 text-[#526478]">{dept.description}</td>
                  <td className="px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setDetailTarget(dept)}
                      className="cursor-pointer font-medium text-[#247b95] hover:underline"
                    >
                      Chi tiết
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[12px] text-[#526478]">
            Hiển thị {filtered.length} phòng ban
          </p>
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        isOpen={detailTarget !== null}
        onClose={() => setDetailTarget(null)}
        title={`Chi tiết phòng ban ${detailTarget?.name ?? ''}`}
        subtitle={detailTarget?.code}
        maxWidthClass="max-w-[480px]"
        footer={
          detailTarget ? (
            <div className="flex w-full items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  const target = detailTarget;
                  setDetailTarget(null);
                  setErrorMessage('');
                  setDeleteTarget(target);
                }}
                className="h-9 cursor-pointer rounded-[8px] border border-[#dc5252]/30 px-4 text-[13px] font-medium text-[#dc5252] hover:bg-[#dc5252]/5"
              >
                Xóa phòng ban
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDetailTarget(null)}
                  className="h-9 cursor-pointer rounded-[8px] border border-[#dce3ea] px-4 text-[13px]"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = detailTarget;
                    setDetailTarget(null);
                    openEdit(target);
                  }}
                  className="h-9 cursor-pointer rounded-[8px] bg-[#247b95] px-4 text-[13px] font-semibold text-white"
                >
                  Sửa
                </button>
              </div>
            </div>
          ) : null
        }
      >
        {detailTarget ? (
          <div className="space-y-3 pb-3 text-[14px]">
            <div className="grid grid-cols-2 gap-3 rounded-[10px] bg-[#f5f7fa] p-4">
              <div>
                <p className="text-[12px] text-[#526478]">Mã phòng ban</p>
                <p className="font-semibold">{detailTarget.code}</p>
              </div>
              <div>
                <p className="text-[12px] text-[#526478]">Số nhân viên</p>
                <p className="font-semibold">{detailTarget.employeeCount}</p>
              </div>
              <div>
                <p className="text-[12px] text-[#526478]">Trưởng phòng</p>
                <p>{detailTarget.managerName}</p>
              </div>
              <div>
                <p className="text-[12px] text-[#526478]">Tên phòng ban</p>
                <p>{detailTarget.name}</p>
              </div>
            </div>
            <p className="text-[#526478]">{detailTarget.description}</p>
          </div>
        ) : null}
      </Modal>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={formState.isOpen}
        onClose={() => setFormState({ isOpen: false, mode: 'create', dept: null })}
        title={formState.mode === 'create' ? 'Thêm phòng ban' : 'Sửa phòng ban'}
        maxWidthClass="max-w-[480px]"
        footer={
          <>
            <button
              type="button"
              onClick={() =>
                setFormState({ isOpen: false, mode: 'create', dept: null })
              }
              className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] px-5 text-[14px]"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="dept-form"
              disabled={isSubmitting}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              <span>Lưu</span>
            </button>
          </>
        }
      >
        <form id="dept-form" onSubmit={handleSave} className="space-y-3 pb-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[13px] font-semibold">Mã PB *</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="PB006"
                className="h-10 w-full rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[13px] font-semibold">
                Tên phòng ban *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Marketing"
                className="h-10 w-full rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-semibold">
              Trưởng phòng
            </label>
            <input
              type="text"
              value={managerName}
              onChange={(e) => setManagerName(e.target.value)}
              placeholder="Nhập tên trưởng phòng"
              className="h-10 w-full rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[13px] font-semibold">Mô tả</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-[8px] border border-[#dce3ea] p-3 text-[14px]"
            />
          </div>
          {errorMessage ? (
            <p className="text-[13px] text-[#dc5252]">{errorMessage}</p>
          ) : null}
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Xóa phòng ban"
        subtitle={deleteTarget?.name}
        maxWidthClass="max-w-[440px]"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] px-5 text-[14px]"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={isSubmitting}
              className="h-10 cursor-pointer rounded-[8px] bg-[#dc5252] px-5 text-[14px] font-semibold text-white"
            >
              Xác nhận xóa
            </button>
          </>
        }
      >
        <div className="space-y-3 pb-3 text-[14px]">
          <p>
            Bạn có chắc chắn muốn xóa phòng ban{' '}
            <span className="font-semibold">{deleteTarget?.name}</span>?
          </p>
          {errorMessage ? (
            <div className="rounded-lg bg-[#dc5252]/10 p-3 text-[13px] text-[#dc5252]">
              {errorMessage}
            </div>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}

/* 4. Phân quyền (350:12388) */
interface PermissionsSettingsPanelProps {
  roles: RoleSummaryItem[];
  permissions: PermissionFeatureRow[];
  onSavePermissions: (rows: PermissionFeatureRow[]) => Promise<void>;
}

const PERM_BADGE: Record<PermissionLevel, { label: string; cls: string }> = {
  full: { label: 'Có quyền', cls: 'bg-[#dcfce7] text-[#15803d]' },
  department: { label: 'Phòng ban', cls: 'bg-[#fef3c7] text-[#b45309]' },
  none: { label: 'Không', cls: 'bg-[#fee2e2] text-[#dc5252]' },
};

const ROLE_ORDER: AccountRole[] = [
  'Quản trị viên',
  'Nhân sự',
  'Quản lý',
  'Kế toán',
  'Nhân viên',
];

export function PermissionsSettingsPanel({
  roles,
  permissions,
  onSavePermissions,
}: PermissionsSettingsPanelProps) {
  const [subTab, setSubTab] = useState<'roles' | 'matrix'>('matrix');
  const [selectedModule, setSelectedModule] =
    useState<PermissionModuleName>('Nhân sự');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [draft, setDraft] = useState<PermissionFeatureRow[]>(permissions);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    setDraft(permissions);
  }, [permissions]);

  const cycleLevel = (rowId: string, role: AccountRole) => {
    if (!isEditing || role === 'Quản trị viên') return;
    const order: PermissionLevel[] = ['full', 'department', 'none'];
    setDraft((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        const curr = row.levels[role];
        const next = order[(order.indexOf(curr) + 1) % order.length];
        return {
          ...row,
          levels: { ...row.levels, [role]: next },
        };
      }),
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSavePermissions(draft);
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const visibleRows = draft.filter((r) => r.module === selectedModule);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-bold text-[#243447]">Phân quyền</h1>
          <p className="mt-1 text-[14px] text-[#526478]">
            Quyền truy cập theo 5 vai trò cố định
          </p>
        </div>

        {subTab === 'matrix' ? (
          isEditing ? (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraft(permissions);
                  setIsEditing(false);
                }}
                className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] px-4 text-[14px]"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="h-10 cursor-pointer rounded-[8px] bg-[#247b95] px-4 text-[14px] font-semibold text-white"
              >
                Lưu phân quyền
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="h-10 cursor-pointer rounded-[8px] bg-[#247b95] px-4 text-[14px] font-semibold text-white hover:bg-[#1e687f]"
            >
              Chỉnh sửa
            </button>
          )
        ) : null}
      </div>

      {/* Sub-tabs */}
      <div className="flex items-center gap-8 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setSubTab('roles')}
          className={`cursor-pointer border-b-2 pb-2.5 text-[14px] ${
            subTab === 'roles'
              ? 'border-[#247b95] font-semibold text-[#247b95]'
              : 'border-transparent text-[#526478]'
          }`}
        >
          Vai trò
        </button>
        <button
          type="button"
          onClick={() => setSubTab('matrix')}
          className={`cursor-pointer border-b-2 pb-2.5 text-[14px] ${
            subTab === 'matrix'
              ? 'border-[#247b95] font-semibold text-[#247b95]'
              : 'border-transparent text-[#526478]'
          }`}
        >
          Phân quyền
        </button>
      </div>

      {subTab === 'roles' ? (
        <div className="grid grid-cols-1 gap-3">
          {roles.map((r) => (
            <div
              key={r.role}
              className="flex items-center justify-between rounded-[10px] border border-slate-100 p-4"
            >
              <div>
                <p className="text-[15px] font-semibold text-[#243447]">
                  {r.role}
                </p>
                <p className="mt-0.5 text-[13px] text-[#526478]">{r.description}</p>
              </div>
              <span className="rounded-full bg-[#e6f3f7] px-3 py-1 text-[12px] font-semibold text-[#247b95]">
                {r.userCount} tài khoản
              </span>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <span className="text-[14px] text-[#526478]">Phân hệ</span>
            <div className="relative">
              <select
                value={selectedModule}
                onChange={(e) =>
                  setSelectedModule(e.target.value as PermissionModuleName)
                }
                className="h-10 w-[180px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px]"
              >
                <option value="Nhân sự">Nhân sự</option>
                <option value="Yêu cầu">Yêu cầu</option>
                <option value="Chấm công">Chấm công</option>
                <option value="Tiền lương">Tiền lương</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="bg-[#f3f6f9] text-[13px] font-semibold text-[#526478]">
                  <th className="rounded-l-md px-4 py-3">Chức năng</th>
                  {ROLE_ORDER.map((r) => (
                    <th key={r} className="px-3 py-3 text-center">
                      {r}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleRows.map((row) => (
                  <tr key={row.id} className="h-[54px]">
                    <td className="px-4 font-medium text-[#243447]">
                      {row.featureName}
                    </td>
                    {ROLE_ORDER.map((role) => {
                      const level = row.levels[role];
                      const badge = PERM_BADGE[level];
                      return (
                        <td key={role} className="px-3 text-center">
                          <button
                            type="button"
                            disabled={!isEditing || role === 'Quản trị viên'}
                            onClick={() => cycleLevel(row.id, role)}
                            className={`rounded-full px-3 py-1 text-[12px] font-semibold ${
                              badge.cls
                            } ${
                              isEditing && role !== 'Quản trị viên'
                                ? 'cursor-pointer ring-2 ring-[#49a5c1]/40'
                                : 'cursor-default'
                            }`}
                          >
                            {badge.label}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-1.5 text-[12px] text-[#526478]">
            <div className="flex flex-wrap items-center gap-3">
              {(['full', 'none', 'department'] as PermissionLevel[]).map((lvl) => (
                <span
                  key={lvl}
                  className={`rounded-full px-2.5 py-0.5 font-semibold ${PERM_BADGE[lvl].cls}`}
                >
                  {PERM_BADGE[lvl].label}
                </span>
              ))}
              <span>Phòng ban: chỉ trong phạm vi phụ trách</span>
            </div>
            <p>
              {isEditing
                ? 'Nhấp vào từng ô quyền (trừ Quản trị viên) để chuyển đổi trạng thái, sau đó bấm Lưu phân quyền.'
                : 'Chọn phân hệ để xem quyền; bấm Chỉnh sửa để thay đổi.'}
            </p>
            <p>Mọi vai trò được xem dữ liệu cá nhân. Quyền quản trị cốt lõi được bảo vệ.</p>
          </div>

          {ACCOUNT_ROLE_OPTIONS.length === 0 ? null : null}
        </>
      )}
    </div>
  );
}
