import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
}

export function EmptyState({
  title = 'Chưa có dữ liệu',
  description = 'Hiện tại chưa có thông tin nào để hiển thị.',
  action,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${
        compact ? 'py-6 px-4' : 'py-10 px-6'
      }`}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#e6faff] text-[#49a5c1]">
        <Inbox className="h-5 w-5" />
      </div>
      <p className="text-[15px] font-semibold text-[#243447]">{title}</p>
      <p className="mt-1 max-w-sm text-[13px] text-[#526478]">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
