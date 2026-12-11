import { Link } from 'react-router-dom';
import type { PendingRequestItem } from '../../types/dashboard';
import { EmptyState } from '../common/EmptyState';

interface PendingRequestsCardProps {
  requests: PendingRequestItem[];
}

export function PendingRequestsCard({ requests }: PendingRequestsCardProps) {
  return (
    <section className="flex flex-col gap-4 rounded-[12px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
      <div>
        <h2 className="text-[20px] font-semibold text-[#243447]">Yêu cầu chờ duyệt</h2>
        <p className="mt-2 text-[14px] font-normal text-[#526478]">
          Đơn từ của nhân viên thuộc bộ phận
        </p>
      </div>

      {requests.length === 0 ? (
        <EmptyState
          compact
          title="Không có yêu cầu chờ duyệt"
          description="Tất cả đơn từ của nhân viên trong bộ phận đã được xử lý."
        />
      ) : (
        <div className="overflow-x-auto">
          <div className="min-w-[540px]">
            {/* Table Header */}
            <div className="grid grid-cols-12 items-center py-[14px] text-[14px]">
              <span className="col-span-4 font-normal text-[#243447]">Nhân viên</span>
              <span className="col-span-3 font-normal text-[#526478]">Loại đơn</span>
              <span className="col-span-3 font-normal text-[#526478]">Ngày gửi</span>
              <span className="col-span-2 text-right font-semibold text-[#247b95]">
                Trạng thái
              </span>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-slate-100">
              {requests.map((req) => (
                <div
                  key={req.id}
                  className="grid grid-cols-12 items-center py-[14px] text-[14px] transition-colors hover:bg-[#f5f7fa]/60"
                >
                  <span className="col-span-4 font-normal text-[#243447]">
                    {req.employeeName}
                  </span>
                  <span className="col-span-3 font-normal text-[#526478]">
                    {req.requestType}
                  </span>
                  <span className="col-span-3 font-normal text-[#526478]">
                    {req.submittedDate}
                  </span>
                  <span className="col-span-2 text-right font-semibold text-[#247b95]">
                    {req.statusLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="pt-1">
        <Link
          to="/requests"
          className="inline-block text-[14px] font-semibold text-[#247b95] transition-colors hover:text-[#49a5c1] hover:underline"
        >
          Xem tất cả yêu cầu
        </Link>
      </div>
    </section>
  );
}
