import { ArrowLeft, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ComingSoonModulePageProps {
  title: string;
  description: string;
}

export function ComingSoonModulePage({ title, description }: ComingSoonModulePageProps) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[28px] font-bold text-[#243447]">{title}</h1>
        <p className="mt-2 text-[15px] text-[#526478]">{description}</p>
      </div>

      <div className="flex flex-col items-center justify-center rounded-[12px] bg-white px-6 py-16 text-center shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#e6faff] text-[#49a5c1]">
          <Layers className="h-6 w-6" />
        </div>
        <h2 className="text-[18px] font-semibold text-[#243447]">
          Phân hệ {title} đang sẵn sàng cho đợt chuyển tiếp theo
        </h2>
        <p className="mt-2 max-w-md text-[14px] text-[#526478]">
          Các frame Figma của phân hệ này sẽ được chuyển đổi lần lượt ngay sau khi hoàn tất kiểm tra
          giai đoạn hiện tại.
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#49a5c1] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3d94af]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay về Trang chủ</span>
        </Link>
      </div>
    </div>
  );
}
