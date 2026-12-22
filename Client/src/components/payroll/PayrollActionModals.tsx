import { AlertTriangle, Calculator, CheckCircle2, Loader2 } from 'lucide-react';
import { useState } from 'react';
import type { PayrollDataIssue } from '../../types/payroll';
import { Modal } from '../common/Modal';

export type PayrollActionType =
  | 'calculate'
  | 'recalculate'
  | 'publish'
  | 'dataCheck'
  | null;

interface PayrollActionModalProps {
  action: PayrollActionType;
  monthLabel: string;
  issues: PayrollDataIssue[];
  onClose: () => void;
  onConfirmAction: (
    action: Exclude<PayrollActionType, null | 'dataCheck'>,
  ) => Promise<void>;
}

export function PayrollActionModal({
  action,
  monthLabel,
  issues,
  onClose,
  onConfirmAction,
}: PayrollActionModalProps) {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  if (!action) return null;

  const handleConfirm = async () => {
    if (action === 'dataCheck') {
      onClose();
      return;
    }
    setIsLoading(true);
    setErrorMessage('');
    try {
      await onConfirmAction(action);
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể thực hiện thao tác. Vui lòng thử lại.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (action === 'dataCheck') {
    return (
      <Modal
        isOpen
        onClose={onClose}
        title="Kiểm tra dữ liệu trước khi khóa"
        subtitle={monthLabel}
        maxWidthClass="max-w-[520px]"
        footer={
          <button
            type="button"
            onClick={onClose}
            className="h-10 cursor-pointer rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f]"
          >
            Đã hiểu
          </button>
        }
      >
        <div className="space-y-3 pb-3 text-[14px]">
          {issues.length === 0 ? (
            <p className="text-[#526478]">
              Không phát hiện bất thường nào về hợp đồng và chấm công.
            </p>
          ) : (
            issues.map((issue) => (
              <div
                key={issue.id}
                className="flex items-start gap-3 rounded-[10px] bg-[#fef3c7]/70 p-4"
              >
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#b45309]" />
                <div>
                  <p className="font-semibold text-[#243447]">
                    {issue.employeeName} ({issue.employeeCode})
                  </p>
                  <p className="mt-1 text-[13px] text-[#526478]">{issue.issue}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </Modal>
    );
  }

  const modalConfig: Record<
    Exclude<PayrollActionType, null | 'dataCheck'>,
    { title: string; message: string; buttonLabel: string; icon: React.ReactNode }
  > = {
    calculate: {
      title: 'Xác nhận tính lương',
      message: `Hệ thống sẽ tổng hợp dữ liệu bảng công đã chốt và hợp đồng lao động để tính bảng lương ${monthLabel}.`,
      buttonLabel: 'Tính lương',
      icon: <Calculator className="mt-0.5 h-5 w-5 shrink-0 text-[#247b95]" />,
    },
    recalculate: {
      title: 'Xác nhận tính lại bảng lương',
      message: `Số liệu lương ${monthLabel} sẽ được tính lại theo dữ liệu chấm công và hợp đồng mới nhất.`,
      buttonLabel: 'Tính lại',
      icon: <Calculator className="mt-0.5 h-5 w-5 shrink-0 text-[#247b95]" />,
    },
    publish: {
      title: 'Phát hành bảng lương',
      message: `Bảng lương ${monthLabel} sẽ chuyển từ trạng thái NHAP sang DA_DUYET. Sau khi phát hành, dữ liệu không thể tính lại hoặc chỉnh sửa.`,
      buttonLabel: 'Phát hành bảng lương',
      icon: <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#247b95]" />,
    },
  };

  const cfg = modalConfig[action];

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={cfg.title}
      subtitle={monthLabel}
      maxWidthClass="max-w-[460px]"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447] hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isLoading}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f] disabled:opacity-70"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>{cfg.buttonLabel}</span>
          </button>
        </>
      }
    >
      <div className="pb-3 text-[14px]">
        <div className="flex items-start gap-3 rounded-[10px] bg-[#e6f3f7] p-4 text-[#243447]">
          {cfg.icon}
          <p>{cfg.message}</p>
        </div>
        {errorMessage ? (
          <div role="alert" className="mt-3 rounded-[10px] bg-[#fef2f2] px-4 py-3 text-[13px] text-[#b91c1c]">
            {errorMessage}
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
