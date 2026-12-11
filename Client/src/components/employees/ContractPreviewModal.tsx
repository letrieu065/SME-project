import type { EmployeeContractSummary } from '../../types/employee';
import { Modal } from '../common/Modal';

interface ContractPreviewModalProps {
  isOpen: boolean;
  contract: EmployeeContractSummary | null;
  employeeName: string;
  onClose: () => void;
}

export function ContractPreviewModal({
  isOpen,
  contract,
  employeeName,
  onClose,
}: ContractPreviewModalProps) {
  if (!contract) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Chi tiết hợp đồng ${contract.code}`}
      subtitle={`Nhân viên: ${employeeName}`}
      maxWidthClass="max-w-[520px]"
      footer={
        <button
          type="button"
          onClick={onClose}
          className="h-10 cursor-pointer rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1e687f]"
        >
          Đóng
        </button>
      }
    >
      <div className="flex flex-col gap-3 pb-3 text-[14px]">
        <div className="grid grid-cols-2 gap-3 rounded-[10px] bg-[#f5f7fa] p-4">
          <div>
            <p className="text-[12px] text-[#526478]">Mã hợp đồng</p>
            <p className="mt-0.5 font-semibold text-[#243447]">{contract.code}</p>
          </div>
          <div>
            <p className="text-[12px] text-[#526478]">Trạng thái</p>
            <p className="mt-0.5 font-semibold text-[#16a34a]">{contract.status}</p>
          </div>
          <div>
            <p className="text-[12px] text-[#526478]">Loại hợp đồng</p>
            <p className="mt-0.5 text-[#243447]">{contract.type}</p>
          </div>
          <div>
            <p className="text-[12px] text-[#526478]">Mức lương cơ bản</p>
            <p className="mt-0.5 font-medium text-[#247b95]">{contract.baseSalary}</p>
          </div>
          <div>
            <p className="text-[12px] text-[#526478]">Ngày bắt đầu</p>
            <p className="mt-0.5 text-[#243447]">{contract.startDate}</p>
          </div>
          <div>
            <p className="text-[12px] text-[#526478]">Ngày kết thúc</p>
            <p className="mt-0.5 text-[#243447]">{contract.endDate}</p>
          </div>
        </div>

        <div className="rounded-[10px] border border-[#dce3ea] p-4">
          <p className="text-[12px] font-medium text-[#526478]">Ghi chú</p>
          <p className="mt-1 text-[14px] leading-relaxed text-[#243447]">
            {contract.notes}
          </p>
        </div>
      </div>
    </Modal>
  );
}
