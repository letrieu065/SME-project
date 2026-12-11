import { AlertCircle, Loader2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { isMockMode } from '../../services/apiClient';
import { payrollService } from '../../services/payrollService';
import type { AsyncStatus } from '../../types/common';
import type {
  AuditPreviewMockScenario,
  PayrollAuditPreviewResponse,
} from '../../types/payroll';
import { ErrorState } from '../common/ErrorState';
import { LoadingState } from '../common/LoadingState';

interface AuditPreviewModalProps {
  isOpen: boolean;
  periodKey: string;
  monthLabel: string;
  department: string;
  defaultHasTimesheetErrors: boolean;
  onClose: () => void;
  onGoFixErrors: () => void;
  onConfirmLock: (force: boolean) => Promise<void>;
}

export function AuditPreviewModal({
  isOpen,
  periodKey,
  monthLabel,
  department,
  defaultHasTimesheetErrors,
  onClose,
  onGoFixErrors,
  onConfirmLock,
}: AuditPreviewModalProps) {
  const [mockScenario, setMockScenario] = useState<AuditPreviewMockScenario>(
    defaultHasTimesheetErrors ? 'with_errors' : 'clean',
  );
  const [auditData, setAuditData] = useState<PayrollAuditPreviewResponse | null>(
    null,
  );
  const [status, setStatus] = useState<AsyncStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const [allowConfirmWithErrors, setAllowConfirmWithErrors] =
    useState<boolean>(false);
  const [isLocking, setIsLocking] = useState<boolean>(false);
  const [lockError, setLockError] = useState<string>('');

  const runAuditPreview = useCallback(
    async (scenario: AuditPreviewMockScenario) => {
      setStatus('loading');
      setErrorMessage('');
      setAllowConfirmWithErrors(false);
      setLockError('');
      try {
        const result = await payrollService.auditPreview({
          periodKey,
          department,
          mockScenario: scenario,
        });
        setAuditData(result);
        setStatus('success');
      } catch (error) {
        setStatus('error');
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Không thể thực hiện đối soát công. Vui lòng thử lại.',
        );
      }
    },
    [department, periodKey],
  );

  useEffect(() => {
    if (!isOpen) return;
    const initialScenario: AuditPreviewMockScenario = defaultHasTimesheetErrors
      ? 'with_errors'
      : 'clean';
    setMockScenario(initialScenario);
    setAllowConfirmWithErrors(false);
    setLockError('');
    setIsLocking(false);
    void runAuditPreview(initialScenario);
  }, [isOpen, defaultHasTimesheetErrors, runAuditPreview]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isLocking) {
        onClose();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isLocking, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleScenarioSwitch = (nextScenario: AuditPreviewMockScenario) => {
    setMockScenario(nextScenario);
    void runAuditPreview(nextScenario);
  };

  const handleConfirmFreeze = async () => {
    if (isLocking || status !== 'success' || !auditData) return;
    if (auditData.hasErrors && !allowConfirmWithErrors) return;

    setIsLocking(true);
    setLockError('');
    try {
      await onConfirmLock(true);
      onClose();
    } catch (error) {
      setLockError(
        error instanceof Error
          ? error.message
          : 'Không thể đóng băng kỳ công. Vui lòng thử lại.',
      );
    } finally {
      setIsLocking(false);
    }
  };

  const hasErrors = auditData?.hasErrors ?? false;
  const canConfirmFreeze =
    status === 'success' &&
    Boolean(auditData) &&
    (!hasErrors || allowConfirmWithErrors) &&
    !isLocking;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isLocking) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="audit-preview-title"
        className="flex max-h-[92vh] w-full max-w-[940px] flex-col rounded-[14px] border border-[#e0e6ed] bg-white p-6 shadow-2xl sm:p-7"
      >
        {/* Modal Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2
              id="audit-preview-title"
              className="text-[24px] font-semibold leading-tight text-[#243447]"
            >
              Đối soát công trước khi chốt
            </h2>
            <p className="mt-1.5 text-[14px] text-[#526478]">
              Kỳ công: {auditData?.monthLabel ?? monthLabel}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isMockMode ? (
              <div
                aria-label="Chọn kịch bản dữ liệu mẫu"
                className="inline-flex rounded-[8px] border border-[#e0e6ed] bg-[#f5f7fa] p-0.5 text-[12px]"
              >
                <button
                  type="button"
                  disabled={status === 'loading' || isLocking}
                  onClick={() => handleScenarioSwitch('with_errors')}
                  className={`cursor-pointer rounded-[6px] px-2.5 py-1.5 font-medium transition-colors ${
                    mockScenario === 'with_errors'
                      ? 'bg-white text-[#92400e] shadow-xs'
                      : 'text-[#526478] hover:text-[#243447]'
                  }`}
                >
                  Mẫu: Có công lỗi
                </button>
                <button
                  type="button"
                  disabled={status === 'loading' || isLocking}
                  onClick={() => handleScenarioSwitch('clean')}
                  className={`cursor-pointer rounded-[6px] px-2.5 py-1.5 font-medium transition-colors ${
                    mockScenario === 'clean'
                      ? 'bg-white text-[#16724d] shadow-xs'
                      : 'text-[#526478] hover:text-[#243447]'
                  }`}
                >
                  Mẫu: Không có lỗi
                </button>
              </div>
            ) : null}

            <button
              type="button"
              onClick={onClose}
              disabled={isLocking}
              className="h-[40px] cursor-pointer rounded-[8px] border border-[#e0e6ed] bg-white px-4 text-[14px] font-medium text-[#243447] transition-colors hover:bg-[#f5f7fa] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Đóng
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="mt-5 flex-1 space-y-5 overflow-y-auto pr-0.5">
          {status === 'loading' ? (
            <div className="py-14">
              <LoadingState label="Đang kiểm tra đối soát công kỳ hiện tại..." />
            </div>
          ) : status === 'error' ? (
            <ErrorState
              title="Không thể thực hiện đối soát công"
              message={errorMessage}
              onRetry={() => runAuditPreview(mockScenario)}
            />
          ) : auditData ? (
            <>
              {/* Summary Status Banner */}
              {hasErrors ? (
                <div className="rounded-[8px] bg-[#fff7e6] px-4 py-3.5">
                  <p className="text-[16px] font-semibold text-[#92400e]">
                    Phát hiện {auditData.totalErrors} bản ghi công lỗi ·{' '}
                    {auditData.affectedEmployeeCount} nhân viên
                  </p>
                  <p className="mt-1 text-[14px] text-[#526478]">
                    Rà soát dữ liệu chấm công trước khi xác nhận khóa kỳ công.
                  </p>
                </div>
              ) : (
                <div className="rounded-[8px] bg-[#eaf5f8] px-4 py-3.5">
                  <p className="text-[16px] font-semibold text-[#16724d]">
                    Không phát hiện bản ghi công lỗi
                  </p>
                  <p className="mt-1 text-[14px] text-[#526478]">
                    Bạn có thể tiếp tục nếu không còn đơn chờ duyệt.
                  </p>
                </div>
              )}

              {/* Audit List Section */}
              <div>
                <h3 className="text-[18px] font-semibold text-[#243447]">
                  Danh sách công lỗi
                </h3>

                <div className="mt-3 overflow-x-auto rounded-[8px] border border-[#e0e6ed]">
                  <table className="w-full min-w-[680px] border-collapse text-left">
                    <thead>
                      <tr className="h-[44px] bg-[#f5f7fa] text-[13px] font-semibold text-[#526478]">
                        <th className="px-4">Mã NV</th>
                        <th className="px-4">Nhân viên</th>
                        <th className="px-4">Ngày công</th>
                        <th className="px-4">Nội dung lỗi</th>
                        <th className="px-4">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e0e6ed] bg-white text-[14px]">
                      {hasErrors && auditData.items.length > 0 ? (
                        auditData.items.map((item) => (
                          <tr key={item.id} className="h-[58px] hover:bg-[#f5f7fa]/40">
                            <td className="px-4 text-[#243447]">{item.employeeCode}</td>
                            <td className="px-4 text-[#243447]">{item.employeeName}</td>
                            <td className="px-4 text-[#243447]">{item.workDate}</td>
                            <td className="px-4 text-[#243447]">{item.errorDetail}</td>
                            <td className="px-4 font-medium text-[#b42318]">
                              {item.statusLabel}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={5}
                            className="h-[200px] px-4 text-center text-[15px] font-medium text-[#526478]"
                          >
                            Không có dữ liệu công lỗi
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Advisory Note + Optional Override Checkbox */}
              {hasErrors ? (
                <div className="space-y-3">
                  <p className="text-[14px] text-[#526478]">
                    Cần kiểm tra hoặc xác nhận xử lý theo nghiệp vụ trước khi khóa.
                  </p>
                  <label className="inline-flex cursor-pointer items-center gap-2.5 text-[14px] font-medium text-[#243447]">
                    <input
                      type="checkbox"
                      checked={allowConfirmWithErrors}
                      disabled={isLocking}
                      onChange={(event) =>
                        setAllowConfirmWithErrors(event.target.checked)
                      }
                      className="h-4 w-4 cursor-pointer rounded border-[#dce3ea] accent-[#247b95]"
                    />
                    <span>
                      Xác nhận đã rà soát công lỗi và vẫn đóng băng kỳ công
                    </span>
                  </label>
                </div>
              ) : (
                <p className="text-[14px] text-[#526478]">
                  Khi khóa kỳ công, dữ liệu của kỳ này không thể chỉnh sửa.
                </p>
              )}

              {lockError ? (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-[8px] bg-[#dc5252]/10 px-4 py-3 text-[13px] text-[#dc5252]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{lockError}</span>
                </div>
              ) : null}
            </>
          ) : null}
        </div>

        {/* Footer Action Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            {hasErrors ? (
              <button
                type="button"
                disabled={isLocking}
                onClick={() => {
                  onClose();
                  onGoFixErrors();
                }}
                className="h-[40px] cursor-pointer rounded-[8px] border border-[#e0e6ed] bg-white px-4 text-[14px] font-medium text-[#243447] transition-colors hover:bg-[#f5f7fa] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Rà soát công lỗi
              </button>
            ) : (
              <button
                type="button"
                disabled={isLocking}
                onClick={onClose}
                className="h-[40px] cursor-pointer rounded-[8px] border border-[#e0e6ed] bg-white px-4 text-[14px] font-medium text-[#243447] transition-colors hover:bg-[#f5f7fa] disabled:cursor-not-allowed disabled:opacity-60"
              >
                Quay lại
              </button>
            )}

            <button
              type="button"
              disabled={status === 'loading' || isLocking}
              onClick={() => runAuditPreview(mockScenario)}
              className="h-[40px] cursor-pointer rounded-[8px] border border-[#e0e6ed] bg-white px-4 text-[14px] font-medium text-[#243447] transition-colors hover:bg-[#f5f7fa] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Kiểm tra lại
            </button>
          </div>

          <button
            type="button"
            disabled={!canConfirmFreeze}
            onClick={handleConfirmFreeze}
            className={`inline-flex h-[40px] items-center justify-center gap-2 rounded-[8px] px-5 text-[14px] font-medium transition-colors ${
              canConfirmFreeze
                ? 'cursor-pointer bg-[#247b95] text-white hover:bg-[#1e687f]'
                : 'cursor-not-allowed bg-[#e5e9ee] text-[#526478]'
            }`}
          >
            {isLocking ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Đang đóng băng...</span>
              </>
            ) : (
              'Tiếp tục chốt công'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
