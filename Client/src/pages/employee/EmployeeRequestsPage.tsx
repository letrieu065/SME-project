import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileX2,
  Loader2,
  Paperclip,
  Plus,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { Modal } from '../../components/common/Modal';
import { LEAVE_TYPE_OPTIONS } from '../../data/requestsMock';
import { employeePortalService } from '../../services/employeePortalService';
import type { AsyncStatus } from '../../types/common';
import type { RequestRecord, RequestType } from '../../types/request';

interface EmployeeRequestsPageProps {
  mode: 'list' | 'create';
}

export function EmployeeRequestsPage({ mode }: EmployeeRequestsPageProps) {
  const navigate = useNavigate();

  const [requests, setRequests] = useState<RequestRecord[]>([]);
  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [selectedRequest, setSelectedRequest] = useState<RequestRecord | null>(null);

  // Create form states
  const [reqType, setReqType] = useState<RequestType>('leave');
  const [leaveType, setLeaveType] = useState<string>(LEAVE_TYPE_OPTIONS[0]);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [startTime, setStartTime] = useState<string>('');
  const [endTime, setEndTime] = useState<string>('');
  const [customTitle, setCustomTitle] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [attachmentName, setAttachmentName] = useState<string>('');
  const [attachmentFile, setAttachmentFile] = useState<File | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>('');
  const [sentRequest, setSentRequest] = useState<RequestRecord | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadRequests = useCallback(async () => {
    if (mode !== 'list') return;
    setStatus('loading');
    setErrorMessage('');
    try {
      const items = await employeePortalService.getMyRequests();
      setRequests(items);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể tải danh sách yêu cầu.',
      );
    }
  }, [mode]);

  useEffect(() => {
    if (mode === 'list') {
      void loadRequests();
    } else {
      setSentRequest(null);
      setFormError('');
      setStartDate('');
      setEndDate('');
      setStartTime('');
      setEndTime('');
      setCustomTitle('');
      setReason('');
      setAttachmentName('');
      setAttachmentFile(undefined);
    }
  }, [mode, loadRequests]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setAttachmentName(file ? file.name : '');
    setAttachmentFile(file);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError('');

    if (!startDate.trim()) {
      setFormError('Vui lòng nhập ngày bắt đầu.');
      return;
    }
    if (reqType === 'leave' && !endDate.trim()) {
      setFormError('Vui lòng nhập ngày kết thúc.');
      return;
    }
    if (reqType === 'overtime' && (!startTime.trim() || !endTime.trim())) {
      setFormError('Vui lòng nhập giờ bắt đầu và giờ kết thúc.');
      return;
    }
    if (reqType === 'attendance_explanation' && !startTime.trim()) {
      setFormError('Vui lòng nhập giờ thực tế cần giải trình.');
      return;
    }
    if (reqType === 'other' && !customTitle.trim()) {
      setFormError('Vui lòng nhập tiêu đề yêu cầu.');
      return;
    }
    if (!reason.trim()) {
      setFormError('Vui lòng nhập lý do cụ thể.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await employeePortalService.createMyRequest({
        type: reqType,
        leaveType: reqType === 'leave' ? leaveType : undefined,
        startDate: startDate.trim(),
        endDate: reqType === 'leave' ? endDate.trim() : undefined,
        startTime:
          reqType === 'overtime' || reqType === 'attendance_explanation'
            ? startTime.trim()
            : undefined,
        endTime: reqType === 'overtime' ? endTime.trim() : undefined,
        customTitle: reqType === 'other' ? customTitle.trim() : undefined,
        reason: reason.trim(),
        attachmentName: attachmentName || undefined,
        attachmentFile,
      });
      setSentRequest(created);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Không thể gửi yêu cầu.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (mode === 'create') {
    return (
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="text-[28px] font-bold text-[#243447]">Tạo yêu cầu</h1>
          <p className="mt-1 text-[14px] text-[#526478]">
            Chọn loại yêu cầu và điền thông tin gửi quản lý xét duyệt
          </p>
        </div>

        {sentRequest ? (
          <div className="max-w-[680px] rounded-[12px] bg-white p-8 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            <div className="flex items-center gap-3 text-[#15803d]">
              <CheckCircle2 className="h-7 w-7" />
              <h2 className="text-[20px] font-bold">Đã gửi yêu cầu thành công</h2>
            </div>
            <p className="mt-3 text-[14px] text-[#526478]">
              Mã yêu cầu <span className="font-semibold text-[#243447]">{sentRequest.code}</span> (
              {sentRequest.typeLabel}) đã được gửi đến quản lý và đang ở trạng thái{' '}
              <span className="font-semibold text-[#b45309]">Chờ duyệt</span>.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/employee/requests')}
                className="h-10 cursor-pointer rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f]"
              >
                Xem danh sách yêu cầu
              </button>
              <button
                type="button"
                onClick={() => setSentRequest(null)}
                className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447]"
              >
                Tạo yêu cầu khác
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="max-w-[680px] space-y-4 rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]"
          >
            <div>
              <label className="mb-1.5 block text-[13px] font-semibold text-[#243447]">
                Loại yêu cầu *
              </label>
              <div className="relative">
                <select
                  value={reqType}
                  onChange={(e) => setReqType(e.target.value as RequestType)}
                  className="h-[42px] w-full cursor-pointer appearance-none rounded-[8px] border border-[#dce3ea] bg-white pr-9 pl-3.5 text-[14px]"
                >
                  <option value="leave">Nghỉ phép</option>
                  <option value="overtime">Làm thêm giờ</option>
                  <option value="attendance_explanation">Giải trình công</option>
                  <option value="other">Yêu cầu khác</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#526478]" />
              </div>
            </div>

            {reqType === 'leave' ? (
              <>
                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold">
                    Loại phép *
                  </label>
                  <select
                    value={leaveType}
                    onChange={(e) => setLeaveType(e.target.value)}
                    className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] bg-white px-3.5 text-[14px]"
                  >
                    {LEAVE_TYPE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[13px] font-semibold">
                      Ngày bắt đầu *
                    </label>
                    <input
                      type="text"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      placeholder="dd/mm/yyyy"
                      className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px]"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[13px] font-semibold">
                      Ngày kết thúc *
                    </label>
                    <input
                      type="text"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      placeholder="dd/mm/yyyy"
                      className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px]"
                    />
                  </div>
                </div>
              </>
            ) : null}

            {reqType === 'overtime' ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold">
                    Ngày làm thêm *
                  </label>
                  <input
                    type="text"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    placeholder="dd/mm/yyyy"
                    className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold">
                    Giờ bắt đầu *
                  </label>
                  <input
                    type="text"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    placeholder="18:00"
                    className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold">
                    Giờ kết thúc *
                  </label>
                  <input
                    type="text"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    placeholder="21:00"
                    className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px]"
                  />
                </div>
              </div>
            ) : null}

            {reqType === 'attendance_explanation' ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold">
                    Ngày giải trình *
                  </label>
                  <input
                    type="text"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    placeholder="dd/mm/yyyy"
                    className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold">
                    Giờ thực tế *
                  </label>
                  <input
                    type="text"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    placeholder="VD: Giờ ra 17:30"
                    className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px]"
                  />
                </div>
              </div>
            ) : null}

            {reqType === 'other' ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold">
                    Tiêu đề yêu cầu *
                  </label>
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="Nhập tiêu đề..."
                    className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-semibold">
                    Ngày gửi / áp dụng *
                  </label>
                  <input
                    type="text"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    placeholder="dd/mm/yyyy"
                    className="h-[42px] w-full rounded-[8px] border border-[#dce3ea] px-3.5 text-[14px]"
                  />
                </div>
              </div>
            ) : null}

            <div>
              <label className="mb-1.5 block text-[13px] font-semibold">
                Lý do *
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Nhập lý do cụ thể..."
                className="w-full rounded-[8px] border border-[#dce3ea] p-3.5 text-[14px]"
              />
            </div>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[13px] font-medium"
                >
                  <Paperclip className="h-3.5 w-3.5 text-[#526478]" />
                  <span>Chọn tệp</span>
                </button>
                {attachmentName ? (
                  <span className="text-[13px] text-[#247b95]">{attachmentName}</span>
                ) : null}
              </div>
            </div>

            {formError ? (
              <div className="flex items-center gap-2 rounded-lg bg-[#dc5252]/10 p-3 text-[13px] text-[#dc5252]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            ) : null}

            <div className="flex items-center justify-end gap-3 pt-2">
              <Link
                to="/employee/requests"
                className="inline-flex h-10 items-center rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447]"
              >
                Hủy
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white hover:bg-[#1e687f] disabled:opacity-70"
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                <span>Gửi yêu cầu</span>
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }

  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const approvedCount = requests.filter((r) => r.status === 'approved').length;
  const rejectedCount = requests.filter((r) => r.status === 'rejected').length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-[#243447]">Yêu cầu của tôi</h1>
          <p className="mt-1 text-[14px] text-[#526478]">
            Gửi và theo dõi yêu cầu cá nhân
          </p>
        </div>

        <Link
          to="/employee/requests/new"
          className="inline-flex h-[40px] items-center gap-2 rounded-[8px] bg-[#247b95] px-4 text-[14px] font-medium text-white hover:bg-[#1e687f]"
        >
          <Plus className="h-4 w-4" />
          <span>Tạo yêu cầu</span>
        </Link>
      </div>

      {/* 3 Stat Cards matching Figma 1:758 */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex h-[116px] flex-col justify-between rounded-[12px] bg-white px-6 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
          <Clock className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
          <p className="text-[30px] font-bold leading-none text-[#247b95]">
            {String(pendingCount).padStart(2, '0')}
          </p>
          <p className="text-[13px] text-[#526478]">Chờ duyệt</p>
        </div>
        <div className="flex h-[116px] flex-col justify-between rounded-[12px] bg-white px-6 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
          <CheckCircle2 className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
          <p className="text-[30px] font-bold leading-none text-[#247b95]">
            {String(approvedCount).padStart(2, '0')}
          </p>
          <p className="text-[13px] text-[#526478]">Đã duyệt</p>
        </div>
        <div className="flex h-[116px] flex-col justify-between rounded-[12px] bg-white px-6 py-4 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
          <FileX2 className="h-[22px] w-[22px] text-[#526478]" strokeWidth={1.8} />
          <p className="text-[30px] font-bold leading-none text-[#247b95]">
            {String(rejectedCount).padStart(2, '0')}
          </p>
          <p className="text-[13px] text-[#526478]">Đã từ chối</p>
        </div>
      </div>

      {status === 'loading' ? (
        <LoadingState variant="page" label="Đang tải danh sách yêu cầu..." />
      ) : status === 'error' ? (
        <ErrorState
          title="Không thể tải yêu cầu của bạn"
          message={errorMessage}
          onRetry={loadRequests}
        />
      ) : requests.length === 0 ? (
        <div className="rounded-[12px] bg-white p-6">
          <EmptyState
            title="Chưa có yêu cầu nào"
            description="Bạn chưa gửi yêu cầu nghỉ phép, OT hoặc giải trình công nào."
          />
        </div>
      ) : (
        <div className="rounded-[12px] bg-white p-5 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="bg-[#f3f6f9] text-[13px] font-semibold text-[#526478]">
                  <th className="rounded-l-md px-4 py-3">Mã yêu cầu</th>
                  <th className="px-4 py-3">Loại yêu cầu</th>
                  <th className="px-4 py-3">Ngày gửi</th>
                  <th className="px-4 py-3">Nội dung</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="rounded-r-md px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((req) => (
                  <tr key={req.id} className="h-[52px]">
                    <td className="px-4 font-medium">{req.code}</td>
                    <td className="px-4">{req.typeLabel}</td>
                    <td className="px-4 text-[#526478]">{req.submittedDate}</td>
                    <td className="px-4">{req.summaryReason}</td>
                    <td className="px-4 font-medium text-[#526478]">
                      {req.statusLabel}
                    </td>
                    <td className="px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedRequest(req)}
                        className="cursor-pointer font-medium text-[#247b95] hover:underline"
                      >
                        Xem
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-[12px] text-[#526478]">
            Nhân viên theo dõi trạng thái; quản lý có thẩm quyền thực hiện phê duyệt.
          </p>
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        isOpen={selectedRequest !== null}
        onClose={() => setSelectedRequest(null)}
        title={`Chi tiết yêu cầu ${selectedRequest?.code ?? ''}`}
        subtitle={
          selectedRequest
            ? `${selectedRequest.typeLabel} · Ngày gửi ${selectedRequest.submittedDate}`
            : undefined
        }
        maxWidthClass="max-w-[500px]"
        footer={
          <button
            type="button"
            onClick={() => setSelectedRequest(null)}
            className="h-9 cursor-pointer rounded-[8px] bg-[#247b95] px-4 text-[13px] font-semibold text-white"
          >
            Đóng
          </button>
        }
      >
        {selectedRequest ? (
          <div className="space-y-3 pb-3 text-[14px]">
            <div className="space-y-2 rounded-[10px] bg-[#f5f7fa] p-4">
              <div className="flex justify-between">
                <span className="text-[#526478]">Trạng thái</span>
                <span className="font-semibold text-[#b45309]">
                  {selectedRequest.statusLabel}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#526478]">Thời gian</span>
                <span>{selectedRequest.timeDetail}</span>
              </div>
              {selectedRequest.extraDetailLabel ? (
                <div className="flex justify-between">
                  <span className="text-[#526478]">
                    {selectedRequest.extraDetailLabel}
                  </span>
                  <span>{selectedRequest.extraDetailValue}</span>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span className="text-[#526478]">Lý do</span>
                <span>{selectedRequest.summaryReason}</span>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
