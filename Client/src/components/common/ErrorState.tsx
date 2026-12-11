import { AlertCircle, RotateCcw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  compact?: boolean;
}

export function ErrorState({
  title = 'Không thể tải dữ liệu',
  message = 'Đã xảy ra sự cố khi kết nối đến hệ thống. Vui lòng thử lại.',
  onRetry,
  compact = false,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center rounded-[12px] bg-white text-center ${
        compact ? 'p-5' : 'p-8'
      }`}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#dc5252]/10 text-[#dc5252]">
        <AlertCircle className="h-5 w-5" />
      </div>
      <p className="text-[15px] font-semibold text-[#243447]">{title}</p>
      <p className="mt-1 max-w-md text-[13px] text-[#526478]">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#49a5c1] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#3b91ac]"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Thử lại</span>
        </button>
      ) : null}
    </div>
  );
}
