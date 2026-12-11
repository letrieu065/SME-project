import { ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingState } from '../../components/common/LoadingState';
import { employeePortalService } from '../../services/employeePortalService';
import type { AsyncStatus } from '../../types/common';
import type { EmployeeNotificationItem } from '../../types/employeePortal';

export function EmployeeNotificationsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<EmployeeNotificationItem[]>([]);
  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const loadNotifications = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const data = await employeePortalService.getMyNotifications();
      setItems(data);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể tải thông báo.',
      );
    }
  }, []);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleOpenItem = async (item: EmployeeNotificationItem) => {
    if (!item.isRead) {
      const updated = await employeePortalService.markNotificationRead(item.id);
      setItems(updated);
    }
    navigate(item.targetRoute);
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-[28px] font-bold text-[#243447]">Thông báo</h1>
        <p className="mt-1 text-[14px] text-[#526478]">
          Thông tin liên quan đến tài khoản cá nhân
        </p>
      </div>

      {status === 'loading' ? (
        <LoadingState variant="page" label="Đang tải thông báo..." />
      ) : status === 'error' ? (
        <ErrorState
          title="Không thể tải thông báo"
          message={errorMessage}
          onRetry={loadNotifications}
        />
      ) : items.length === 0 ? (
        <div className="rounded-[12px] bg-white p-6">
          <EmptyState
            title="Không có thông báo mới"
            description="Bạn chưa có thông báo nào từ hệ thống."
          />
        </div>
      ) : (
        <div className="flex flex-col gap-3 rounded-[12px] bg-white p-5 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => void handleOpenItem(item)}
              className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-[10px] p-4 text-left transition-colors ${
                item.isRead
                  ? 'bg-[#f8fafc] hover:bg-slate-100'
                  : 'bg-[#f4f7fb] hover:bg-[#e6f3f7]/60'
              }`}
            >
              <div>
                <p className="text-[15px] font-semibold text-[#243447]">
                  {item.title}
                </p>
                <p className="mt-1 text-[13px] text-[#526478]">
                  {item.date} · {item.description}
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-[#247b95]">
                <span>Xem</span>
                <ChevronRight className="h-4 w-4" />
              </span>
            </button>
          ))}
        </div>
      )}

      <div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="h-9 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-4 text-[13px] font-medium text-[#243447] hover:bg-slate-50"
        >
          Quay lại
        </button>
      </div>
    </div>
  );
}
