import type { AttendanceQualityItem } from '../../types/dashboard';
import { EmptyState } from '../common/EmptyState';

interface AttendanceQualityCardProps {
  items: AttendanceQualityItem[];
}

export function AttendanceQualityCard({ items }: AttendanceQualityCardProps) {
  const totalCount = items.reduce((sum, item) => sum + item.count, 0);
  const maxCount = items.reduce((max, item) => (item.count > max ? item.count : max), 0);

  return (
    <section className="flex flex-col gap-4 rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
      <h2 className="text-[20px] font-semibold text-[#243447]">
        Chất lượng chấm công hôm nay
      </h2>

      {items.length === 0 || totalCount === 0 ? (
        <EmptyState
          compact
          title="Chưa có dữ liệu chấm công"
          description="Dữ liệu chấm công hôm nay sẽ hiển thị khi nhân viên bắt đầu check-in."
        />
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((item) => {
            const widthPercent =
              maxCount > 0 ? Math.max(8, Math.round((item.count / maxCount) * 100)) : 0;
            return (
              <div key={item.key} className="flex items-center gap-4">
                <span className="w-[120px] shrink-0 text-[14px] font-normal text-[#243447]">
                  {item.label}
                </span>
                <div className="flex flex-1 items-center gap-4">
                  <div className="max-w-[576px] flex-1">
                    <div
                      className="h-[12px] rounded-[6px] transition-all duration-300"
                      style={{
                        width: `${widthPercent}%`,
                        backgroundColor: item.colorHex,
                      }}
                    />
                  </div>
                  <span className="w-8 text-[14px] font-normal text-[#243447]">
                    {String(item.count).padStart(2, '0')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
