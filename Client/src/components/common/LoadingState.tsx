import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  variant?: 'page' | 'section' | 'inline';
  label?: string;
}

export function LoadingState({
  variant = 'section',
  label = 'Đang tải dữ liệu...',
}: LoadingStateProps) {
  if (variant === 'inline') {
    return (
      <div className="flex items-center justify-center gap-2 py-4 text-sm text-[#526478]">
        <Loader2 className="h-4 w-4 animate-spin text-[#49a5c1]" />
        <span>{label}</span>
      </div>
    );
  }

  if (variant === 'page') {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 rounded-[12px] bg-white p-8">
        <Loader2 className="h-9 w-9 animate-spin text-[#49a5c1]" />
        <p className="text-[15px] font-medium text-[#526478]">{label}</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-[180px] flex-col items-center justify-center gap-2.5 rounded-[12px] bg-white p-6">
      <Loader2 className="h-7 w-7 animate-spin text-[#49a5c1]" />
      <p className="text-sm text-[#526478]">{label}</p>
    </div>
  );
}
