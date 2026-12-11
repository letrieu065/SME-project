import { ChevronDown, Clock, Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { ShiftTemplate } from '../../types/attendance';
import type {
  ActivityLogRecord,
  AttendancePolicySettings,
  LeavePolicySettings,
  PayrollPolicySettings,
} from '../../types/settings';
import { EmptyState } from '../common/EmptyState';
import { Modal } from '../common/Modal';

/* 5. Quy định chấm công & Mẫu ca làm (350:12572, 351:13058, 351:13152, 351:13578) */
interface AttendancePolicyPanelProps {
  policy: AttendancePolicySettings;
  onSavePolicy: (policy: AttendancePolicySettings) => Promise<void>;
  onSaveShift: (shift: Omit<ShiftTemplate, 'id'> & { id?: string }) => Promise<void>;
  onDeleteShift: (id: string) => Promise<void>;
}

export function AttendancePolicyPanel({
  policy,
  onSavePolicy,
  onSaveShift,
  onDeleteShift,
}: AttendancePolicyPanelProps) {
  const [form, setForm] = useState<AttendancePolicySettings>(policy);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const [shiftModal, setShiftModal] = useState<{
    isOpen: boolean;
    editing: ShiftTemplate | null;
  }>({ isOpen: false, editing: null });
  const [shiftCode, setShiftCode] = useState<string>('');
  const [shiftName, setShiftName] = useState<string>('');
  const [shiftStart, setShiftStart] = useState<string>('08:00');
  const [shiftEnd, setShiftEnd] = useState<string>('17:00');
  const [deleteShiftTarget, setDeleteShiftTarget] =
    useState<ShiftTemplate | null>(null);

  useEffect(() => {
    setForm(policy);
  }, [policy]);

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await onSavePolicy(form);
    } finally {
      setIsSaving(false);
    }
  };

  const openShiftModal = (shift: ShiftTemplate | null) => {
    setShiftCode(shift?.code ?? '');
    setShiftName(shift?.name ?? '');
    setShiftStart(shift?.startTime ?? '08:00');
    setShiftEnd(shift?.endTime ?? '17:00');
    setShiftModal({ isOpen: true, editing: shift });
  };

  const handleShiftSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!shiftCode.trim() || !shiftName.trim()) return;
    await onSaveShift({
      id: shiftModal.editing?.id,
      code: shiftCode,
      name: shiftName,
      startTime: shiftStart,
      endTime: shiftEnd,
    });
    setShiftModal({ isOpen: false, editing: null });
  };

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSave} className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[24px] font-bold text-[#243447]">
              Quy định chấm công
            </h1>
            <p className="mt-1 text-[14px] text-[#526478]">
              Thiết lập giờ làm chuẩn, giới hạn đi muộn và danh sách mẫu ca làm
            </p>
          </div>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f]"
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>Lưu quy định</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 rounded-[12px] border border-slate-100 p-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[13px] font-semibold">
              Giờ vào mặc định
            </label>
            <input
              type="text"
              value={form.workStartTime}
              onChange={(e) => setForm({ ...form, workStartTime: e.target.value })}
              className="h-10 w-full rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-semibold">
              Giờ ra mặc định
            </label>
            <input
              type="text"
              value={form.workEndTime}
              onChange={(e) => setForm({ ...form, workEndTime: e.target.value })}
              className="h-10 w-full rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-semibold">
              Cho phép đi muộn (phút)
            </label>
            <input
              type="number"
              value={form.lateGraceMinutes}
              onChange={(e) =>
                setForm({ ...form, lateGraceMinutes: Number(e.target.value) })
              }
              className="h-10 w-full rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-semibold">
              Cho phép về sớm (phút)
            </label>
            <input
              type="number"
              value={form.earlyLeaveGraceMinutes}
              onChange={(e) =>
                setForm({ ...form, earlyLeaveGraceMinutes: Number(e.target.value) })
              }
              className="h-10 w-full rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 text-[14px] sm:col-span-2">
            <input
              type="checkbox"
              checked={form.requireGpsCheckin}
              onChange={(e) =>
                setForm({ ...form, requireGpsCheckin: e.target.checked })
              }
              className="h-4 w-4 accent-[#247b95]"
            />
            <span>Yêu cầu xác thực vị trí GPS khi chấm công di động</span>
          </label>
        </div>
      </form>

      {/* Mẫu ca làm */}
      <div className="rounded-[12px] border border-slate-100 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-[16px] font-bold text-[#243447]">Mẫu ca làm</h3>
          <button
            type="button"
            onClick={() => openShiftModal(null)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#dce3ea] px-3.5 text-[13px] font-medium hover:bg-slate-50"
          >
            <Plus className="h-4 w-4" />
            <span>Tạo mẫu ca làm</span>
          </button>
        </div>

        <div className="divide-y divide-slate-100">
          {policy.shiftTemplates.map((shift) => (
            <div
              key={shift.id}
              className="flex items-center justify-between py-3 text-[14px]"
            >
              <div>
                <p className="font-semibold text-[#243447]">
                  {shift.code} — {shift.name}
                </p>
                <p className="text-[13px] text-[#526478]">
                  {shift.startTime} – {shift.endTime}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openShiftModal(shift)}
                  aria-label={`Sửa ${shift.name}`}
                  className="cursor-pointer rounded p-1.5 text-[#526478] hover:bg-slate-100"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteShiftTarget(shift)}
                  aria-label={`Xóa ${shift.name}`}
                  className="cursor-pointer rounded p-1.5 text-[#dc5252] hover:bg-[#dc5252]/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal
        isOpen={shiftModal.isOpen}
        onClose={() => setShiftModal({ isOpen: false, editing: null })}
        title={shiftModal.editing ? 'Sửa mẫu ca làm' : 'Tạo mẫu ca làm'}
        maxWidthClass="max-w-[440px]"
        footer={
          <>
            <button
              type="button"
              onClick={() => setShiftModal({ isOpen: false, editing: null })}
              className="h-9 cursor-pointer rounded-[8px] border border-[#dce3ea] px-4 text-[13px]"
            >
              Hủy
            </button>
            <button
              type="submit"
              form="policy-shift-form"
              className="h-9 cursor-pointer rounded-[8px] bg-[#247b95] px-4 text-[13px] font-semibold text-white"
            >
              Lưu
            </button>
          </>
        }
      >
        <form id="policy-shift-form" onSubmit={handleShiftSubmit} className="space-y-3 pb-3">
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={shiftCode}
              onChange={(e) => setShiftCode(e.target.value)}
              placeholder="Mã ca (HC)"
              className="h-10 rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
            />
            <input
              type="text"
              value={shiftName}
              onChange={(e) => setShiftName(e.target.value)}
              placeholder="Tên ca"
              className="h-10 rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={shiftStart}
              onChange={(e) => setShiftStart(e.target.value)}
              placeholder="08:00"
              className="h-10 rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
            />
            <input
              type="text"
              value={shiftEnd}
              onChange={(e) => setShiftEnd(e.target.value)}
              placeholder="17:00"
              className="h-10 rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
            />
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={deleteShiftTarget !== null}
        onClose={() => setDeleteShiftTarget(null)}
        title="Xóa mẫu ca làm"
        maxWidthClass="max-w-[420px]"
        footer={
          <>
            <button
              type="button"
              onClick={() => setDeleteShiftTarget(null)}
              className="h-9 cursor-pointer rounded-[8px] border border-[#dce3ea] px-4 text-[13px]"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={async () => {
                if (!deleteShiftTarget) return;
                await onDeleteShift(deleteShiftTarget.id);
                setDeleteShiftTarget(null);
              }}
              className="h-9 cursor-pointer rounded-[8px] bg-[#dc5252] px-4 text-[13px] font-semibold text-white"
            >
              Xóa
            </button>
          </>
        }
      >
        <p className="pb-3 text-[14px]">
          Xác nhận xóa mẫu ca <span className="font-semibold">{deleteShiftTarget?.name}</span>?
        </p>
      </Modal>
    </div>
  );
}

/* 6. Quy định nghỉ phép (350:12690, 351:13432) */
interface LeavePolicyPanelProps {
  policy: LeavePolicySettings;
  onSave: (policy: LeavePolicySettings) => Promise<void>;
}

export function LeavePolicyPanel({ policy, onSave }: LeavePolicyPanelProps) {
  const [form, setForm] = useState<LeavePolicySettings>(policy);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    setForm(policy);
  }, [policy]);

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
            Quy định nghỉ phép
          </h1>
          <p className="mt-1 text-[14px] text-[#526478]">
            Cấu hình quỹ phép năm và điều kiện gửi đơn nghỉ phép
          </p>
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f]"
        >
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          <span>Lưu quy định</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-[12px] border border-slate-100 p-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold">
            Số ngày phép năm tiêu chuẩn
          </label>
          <input
            type="number"
            value={form.annualLeaveDays}
            onChange={(e) =>
              setForm({ ...form, annualLeaveDays: Number(e.target.value) })
            }
            className="h-10 w-full rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold">
            Số ngày báo trước tối thiểu
          </label>
          <input
            type="number"
            value={form.advanceNoticeDays}
            onChange={(e) =>
              setForm({ ...form, advanceNoticeDays: Number(e.target.value) })
            }
            className="h-10 w-full rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold">
            Số ngày phép tối đa được chuyển sang năm sau
          </label>
          <input
            type="number"
            value={form.maxCarryOverDays}
            onChange={(e) =>
              setForm({ ...form, maxCarryOverDays: Number(e.target.value) })
            }
            className="h-10 w-full rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
          />
        </div>
        <div className="flex flex-col justify-center gap-2.5 text-[14px]">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={form.allowCarryOver}
              onChange={(e) =>
                setForm({ ...form, allowCarryOver: e.target.checked })
              }
              className="h-4 w-4 accent-[#247b95]"
            />
            <span>Cho phép cộng dồn phép sang quý I năm sau</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={form.requireAttachmentForSickLeave}
              onChange={(e) =>
                setForm({
                  ...form,
                  requireAttachmentForSickLeave: e.target.checked,
                })
              }
              className="h-4 w-4 accent-[#247b95]"
            />
            <span>Bắt buộc đính kèm giấy xác nhận khi nghỉ ốm</span>
          </label>
        </div>
      </div>
    </form>
  );
}

/* 7. Chính sách tiền lương (350:12789, 351:13491) */
interface PayrollPolicyPanelProps {
  policy: PayrollPolicySettings;
  onSave: (policy: PayrollPolicySettings) => Promise<void>;
}

export function PayrollPolicyPanel({ policy, onSave }: PayrollPolicyPanelProps) {
  const [form, setForm] = useState<PayrollPolicySettings>(policy);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    setForm(policy);
  }, [policy]);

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
            Chính sách tiền lương
          </h1>
          <p className="mt-1 text-[14px] text-[#526478]">
            Thiết lập công chuẩn, hệ số OT và tỷ lệ trích đóng bảo hiểm
          </p>
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f]"
        >
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          <span>Lưu chính sách</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-[12px] border border-slate-100 p-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold">
            Số ngày công chuẩn / tháng
          </label>
          <input
            type="number"
            value={form.standardWorkDays}
            onChange={(e) =>
              setForm({ ...form, standardWorkDays: Number(e.target.value) })
            }
            className="h-10 w-full rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold">
            Ngày chi trả lương hàng tháng
          </label>
          <input
            type="number"
            value={form.payrollDayOfMonth}
            onChange={(e) =>
              setForm({ ...form, payrollDayOfMonth: Number(e.target.value) })
            }
            className="h-10 w-full rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold">
            Hệ số OT ngày thường (%)
          </label>
          <input
            type="number"
            value={form.overtimeWeekdayRate}
            onChange={(e) =>
              setForm({ ...form, overtimeWeekdayRate: Number(e.target.value) })
            }
            className="h-10 w-full rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold">
            Hệ số OT cuối tuần (%)
          </label>
          <input
            type="number"
            value={form.overtimeWeekendRate}
            onChange={(e) =>
              setForm({ ...form, overtimeWeekendRate: Number(e.target.value) })
            }
            className="h-10 w-full rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-semibold">
            Tỷ lệ bảo hiểm NLĐ đóng (%)
          </label>
          <input
            type="number"
            step="0.5"
            value={form.socialInsuranceRate}
            onChange={(e) =>
              setForm({ ...form, socialInsuranceRate: Number(e.target.value) })
            }
            className="h-10 w-full rounded-[8px] border border-[#dce3ea] px-3 text-[14px]"
          />
        </div>
      </div>
    </form>
  );
}

/* 8. Lịch sử hoạt động (350:12916, 351:13228) */
interface ActivityLogsPanelProps {
  logs: ActivityLogRecord[];
}

export function ActivityLogsPanel({ logs }: ActivityLogsPanelProps) {
  const [search, setSearch] = useState<string>('');
  const [moduleFilter, setModuleFilter] = useState<string>('all');
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [detailTarget, setDetailTarget] = useState<ActivityLogRecord | null>(null);

  const filtered = logs.filter((log) => {
    const q = search.trim().toLowerCase();
    if (q) {
      const match =
        log.actorName.toLowerCase().includes(q) ||
        log.actionTitle.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (moduleFilter !== 'all' && log.module !== moduleFilter) return false;
    if (actionFilter !== 'all' && log.actionType !== actionFilter) return false;
    return true;
  });

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[24px] font-bold text-[#243447]">
          Lịch sử hoạt động
        </h1>
        <p className="mt-1 text-[14px] text-[#526478]">
          Theo dõi thao tác quan trọng trong hệ thống
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-10 w-full items-center rounded-[8px] border border-[#dce3ea] px-3 sm:w-[270px]">
          <Search className="mr-2 h-4 w-4 text-[#526478]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo người thực hiện, thao tác..."
            className="w-full text-[14px] focus:outline-none"
          />
        </div>

        <div className="relative">
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="h-10 w-[160px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px]"
          >
            <option value="all">Tất cả phân hệ</option>
            <option value="Nhân sự">Nhân sự</option>
            <option value="Hợp đồng">Hợp đồng</option>
            <option value="Tiền lương">Tiền lương</option>
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
        </div>

        <div className="relative">
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="h-10 w-[160px] cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3 text-[14px]"
          >
            <option value="all">Tất cả hành động</option>
            <option value="update">Cập nhật</option>
            <option value="lock">Khóa dữ liệu</option>
            <option value="create">Tạo mới</option>
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Không có lịch sử hoạt động"
          description="Không tìm thấy thao tác nào khớp với bộ lọc hiện tại."
        />
      ) : (
        <div className="divide-y divide-slate-100 rounded-[12px] border border-slate-100">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-4 p-4"
            >
              <div className="flex items-start gap-4">
                <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-[#526478]">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[13px] font-medium text-[#247b95]">
                    {item.timestamp} · {item.actorName}
                  </p>
                  <p className="mt-0.5 text-[15px] font-semibold text-[#243447]">
                    {item.actionTitle}
                  </p>
                  <p className="mt-0.5 text-[13px] text-[#526478]">
                    {item.module}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDetailTarget(item)}
                className="h-9 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[13px] font-medium text-[#243447] hover:bg-slate-50"
              >
                Chi tiết
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={detailTarget !== null}
        onClose={() => setDetailTarget(null)}
        title="Chi tiết hoạt động"
        subtitle={
          detailTarget
            ? `${detailTarget.timestamp} · ${detailTarget.actorName}`
            : undefined
        }
        maxWidthClass="max-w-[480px]"
        footer={
          <button
            type="button"
            onClick={() => setDetailTarget(null)}
            className="h-9 cursor-pointer rounded-[8px] bg-[#247b95] px-4 text-[13px] font-semibold text-white"
          >
            Đóng
          </button>
        }
      >
        {detailTarget ? (
          <div className="space-y-3 pb-3 text-[14px]">
            <p className="font-semibold text-[#243447]">
              {detailTarget.actionTitle}
            </p>
            <p className="text-[13px] text-[#526478]">
              Phân hệ: {detailTarget.module}
            </p>
            <div className="rounded-[10px] bg-[#f5f7fa] p-4 text-[#243447]">
              {detailTarget.detail}
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
