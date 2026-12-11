import { AlertCircle, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type {
  PayrollAdjustmentItem,
  PayrollAdjustmentType,
  PayrollEmployeeRow,
  PayrollPeriodStatus,
} from '../../types/payroll';

interface PayrollDetailDrawerProps {
  isOpen: boolean;
  monthLabel: string;
  periodStatus: PayrollPeriodStatus;
  employeeRow: PayrollEmployeeRow | null;
  onClose: () => void;
  onSaveAdjustment: (
    employeeId: string,
    payload: {
      id?: string;
      title: string;
      type: PayrollAdjustmentType;
      amount: number;
      note?: string;
    },
  ) => Promise<void>;
  onDeleteAdjustment: (employeeId: string, adjustmentId: string) => Promise<void>;
}

function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')} đ`;
}

export function PayrollDetailDrawer({
  isOpen,
  monthLabel,
  periodStatus,
  employeeRow,
  onClose,
  onSaveAdjustment,
  onDeleteAdjustment,
}: PayrollDetailDrawerProps) {
  const [showAdjForm, setShowAdjForm] = useState<boolean>(false);
  const [editingAdj, setEditingAdj] = useState<PayrollAdjustmentItem | null>(null);
  const [title, setTitle] = useState<string>('');
  const [adjType, setAdjType] = useState<PayrollAdjustmentType>('bonus');
  const [amount, setAmount] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (!isOpen) return;
    setShowAdjForm(false);
    setEditingAdj(null);
    setTitle('');
    setAdjType('bonus');
    setAmount('');
    setErrorMessage('');

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !employeeRow) return null;

  const canEditAdjustments = periodStatus === 'pending_approval';

  const openAddForm = () => {
    setEditingAdj(null);
    setTitle('');
    setAdjType('bonus');
    setAmount('');
    setErrorMessage('');
    setShowAdjForm(true);
  };

  const openEditForm = (item: PayrollAdjustmentItem) => {
    setEditingAdj(item);
    setTitle(item.title);
    setAdjType(item.type);
    setAmount(String(item.amount));
    setErrorMessage('');
    setShowAdjForm(true);
  };

  const handleSubmitAdj = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    if (!title.trim()) {
      setErrorMessage('Vui lòng nhập tên khoản phát sinh.');
      return;
    }
    const parsedAmount = Number(amount);
    if (!amount.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setErrorMessage('Vui lòng nhập số tiền hợp lệ (> 0).');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSaveAdjustment(employeeRow.employeeId, {
        id: editingAdj?.id,
        title: title.trim(),
        type: adjType,
        amount: parsedAmount,
      });
      setShowAdjForm(false);
      setEditingAdj(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể lưu khoản phát sinh.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex justify-end bg-[#243447]/40 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-[540px] flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-[20px] font-bold text-[#243447]">
              Chi tiết tiền lương
            </h2>
            <p className="mt-1 text-[16px] font-bold text-[#243447]">
              {employeeRow.employeeName} · {employeeRow.employeeCode}
            </p>
            <p className="mt-0.5 text-[13px] text-[#526478]">{monthLabel}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chi tiết lương"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#526478] hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 text-[14px]">
          {/* DỮ LIỆU ĐẦU VÀO */}
          <div className="rounded-[10px] bg-[#f5f7fa] p-4">
            <p className="mb-3 text-[12px] font-bold uppercase tracking-wide text-[#526478]">
              DỮ LIỆU ĐẦU VÀO
            </p>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-[#526478]">Lương cơ bản</span>
                <span className="font-medium text-[#243447]">
                  {formatVnd(employeeRow.baseSalary)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#526478]">Công chuẩn / Công tính lương</span>
                <span className="text-[#243447]">{employeeRow.workDaysLabel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#526478]">Phòng ban</span>
                <span className="text-[#243447]">{employeeRow.department}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#526478]">Đi muộn / về sớm</span>
                <span className="text-[#243447]">{employeeRow.lateSummary}</span>
              </div>
            </div>
          </div>

          {/* THU NHẬP */}
          <div className="rounded-[10px] bg-[#f5f7fa] p-4">
            <p className="mb-3 text-[12px] font-bold uppercase tracking-wide text-[#526478]">
              THU NHẬP
            </p>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-[#526478]">Lương thời gian</span>
                <span className="text-[#243447]">
                  {formatVnd(employeeRow.baseSalary)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#526478]">Phụ cấp</span>
                <span className="text-[#243447]">
                  {formatVnd(employeeRow.allowance)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#526478]">Lương làm thêm</span>
                <span className="text-[#243447]">
                  {formatVnd(employeeRow.overtimePay)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-semibold">
                <span className="text-[#243447]">Tổng thu nhập</span>
                <span className="text-[#243447]">
                  {formatVnd(employeeRow.grossIncome)}
                </span>
              </div>
            </div>
          </div>

          {/* KHẤU TRỪ */}
          <div className="rounded-[10px] bg-[#f5f7fa] p-4">
            <p className="mb-3 text-[12px] font-bold uppercase tracking-wide text-[#526478]">
              KHẤU TRỪ
            </p>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-[#526478]">Bảo hiểm</span>
                <span className="text-[#243447]">
                  {formatVnd(employeeRow.insurance)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#526478]">Thuế TNCN</span>
                <span className="text-[#243447]">{formatVnd(employeeRow.tax)}</span>
              </div>
            </div>
          </div>

          {/* KHOẢN PHÁT SINH */}
          <div className="rounded-[10px] bg-[#f5f7fa] p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[12px] font-bold uppercase tracking-wide text-[#526478]">
                KHOẢN PHÁT SINH
              </p>
              <span className="text-[12px] text-[#526478]">
                {canEditAdjustments ? 'Nhập thủ công' : 'Đã khóa chỉnh sửa'}
              </span>
            </div>

            {employeeRow.adjustments.length === 0 ? (
              <div className="flex items-center justify-between py-1">
                <span className="font-medium text-[#243447]">
                  Chưa có khoản phát sinh
                </span>
                <span className="text-[#243447]">0 đ</span>
              </div>
            ) : (
              <div className="mb-3 space-y-2">
                {employeeRow.adjustments.map((adj) => (
                  <div
                    key={adj.id}
                    className="flex items-center justify-between rounded-lg bg-white px-3 py-2"
                  >
                    <div>
                      <p className="font-medium text-[#243447]">{adj.title}</p>
                      <p className="text-[12px] text-[#526478]">
                        {adj.type === 'bonus' ? 'Thưởng / Cộng' : 'Khấu trừ'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-semibold ${
                          adj.type === 'bonus' ? 'text-[#15803d]' : 'text-[#dc5252]'
                        }`}
                      >
                        {adj.type === 'bonus' ? '+' : '-'}
                        {formatVnd(adj.amount)}
                      </span>
                      {canEditAdjustments ? (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditForm(adj)}
                            aria-label="Sửa khoản phát sinh"
                            className="cursor-pointer rounded p-1 text-[#526478] hover:bg-slate-100"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void onDeleteAdjustment(employeeRow.employeeId, adj.id)
                            }
                            aria-label="Xóa khoản phát sinh"
                            className="cursor-pointer rounded p-1 text-[#dc5252] hover:bg-[#dc5252]/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {canEditAdjustments && !showAdjForm ? (
              <button
                type="button"
                onClick={openAddForm}
                className="mt-2 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#dce3ea] bg-white px-3.5 text-[13px] font-medium text-[#243447] hover:bg-slate-50"
              >
                <Plus className="h-4 w-4" />
                <span>Thêm / sửa khoản</span>
              </button>
            ) : null}

            {showAdjForm ? (
              <form
                onSubmit={handleSubmitAdj}
                className="mt-3 space-y-3 rounded-lg border border-[#dce3ea] bg-white p-3.5"
              >
                <p className="text-[13px] font-semibold text-[#243447]">
                  {editingAdj ? 'Sửa khoản phát sinh' : 'Thêm khoản phát sinh'}
                </p>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Tên khoản (VD: Thưởng hiệu suất)"
                  className="h-9 w-full rounded-md border border-[#dce3ea] px-3 text-[13px] focus:border-[#49a5c1] focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={adjType}
                    onChange={(e) =>
                      setAdjType(e.target.value as PayrollAdjustmentType)
                    }
                    className="h-9 rounded-md border border-[#dce3ea] bg-white px-2.5 text-[13px] focus:border-[#49a5c1] focus:outline-none"
                  >
                    <option value="bonus">Cộng (+)</option>
                    <option value="deduction">Trừ (-)</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Số tiền (VNĐ)"
                    className="h-9 rounded-md border border-[#dce3ea] px-3 text-[13px] focus:border-[#49a5c1] focus:outline-none"
                  />
                </div>
                {errorMessage ? (
                  <p className="flex items-center gap-1.5 text-[12px] text-[#dc5252]">
                    <AlertCircle className="h-3.5 w-3.5" />
                    <span>{errorMessage}</span>
                  </p>
                ) : null}
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAdjForm(false)}
                    className="h-8 cursor-pointer rounded-md border border-[#dce3ea] px-3 text-[12px] text-[#243447]"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-[#247b95] px-3 text-[12px] font-semibold text-white disabled:opacity-70"
                  >
                    {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                    <span>Lưu</span>
                  </button>
                </div>
              </form>
            ) : null}
          </div>

          {/* Net Salary Highlight Box */}
          <div className="rounded-[10px] bg-[#dcfce7]/70 p-4">
            <p className="text-[12px] font-bold uppercase tracking-wide text-[#15803d]">
              LƯƠNG THỰC NHẬN
            </p>
            <p className="mt-1.5 text-[28px] font-bold text-[#15803d]">
              {formatVnd(employeeRow.netSalary)}
            </p>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="border-t border-slate-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
