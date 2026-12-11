import type { ContractRecord } from '../../types/contract';
import { Modal } from '../common/Modal';

interface ContractDetailModalProps {
  isOpen: boolean;
  contract: ContractRecord | null;
  onClose: () => void;
  onEdit: (contract: ContractRecord) => void;
}

function formatVnd(amount: number): string {
  return `${amount.toLocaleString('vi-VN')} VNĐ`;
}

export function ContractDetailModal({
  isOpen,
  contract,
  onClose,
  onEdit,
}: ContractDetailModalProps) {
  if (!contract) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Chi tiết hợp đồng ${contract.code}`}
      subtitle={`${contract.employeeName} · Phòng ${contract.department}`}
      maxWidthClass="max-w-[540px]"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="h-10 cursor-pointer rounded-[8px] border border-[#dce3ea] bg-white px-5 text-[14px] font-medium text-[#243447] transition-colors hover:bg-slate-50"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(contract);
            }}
            className="h-10 cursor-pointer rounded-[8px] bg-[#247b95] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1e687f]"
          >
            Chỉnh sửa
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-4 pb-3 text-[14px]">
        <div className="grid grid-cols-2 gap-4 rounded-[10px] bg-[#f5f7fa] p-4">
          <div>
            <p className="text-[12px] text-[#526478]">Mã hợp đồng</p>
            <p className="mt-0.5 font-semibold text-[#243447]">{contract.code}</p>
          </div>
          <div>
            <p className="text-[12px] text-[#526478]">Trạng thái</p>
            <p className="mt-0.5 font-semibold text-[#247b95]">
              {contract.statusLabel}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#526478]">Nhân viên</p>
            <p className="mt-0.5 font-medium text-[#243447]">
              {contract.employeeName}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#526478]">Phòng ban</p>
            <p className="mt-0.5 text-[#243447]">{contract.department}</p>
          </div>
          <div>
            <p className="text-[12px] text-[#526478]">Loại hợp đồng</p>
            <p className="mt-0.5 text-[#243447]">{contract.type}</p>
          </div>
          <div>
            <p className="text-[12px] text-[#526478]">Thời hạn</p>
            <p className="mt-0.5 text-[#243447]">
              {contract.startDate} – {contract.endDate}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#526478]">Lương cơ bản</p>
            <p className="mt-0.5 font-semibold text-[#247b95]">
              {formatVnd(contract.baseSalary)}
            </p>
          </div>
          <div>
            <p className="text-[12px] text-[#526478]">Phụ cấp</p>
            <p className="mt-0.5 font-medium text-[#243447]">
              {formatVnd(contract.allowance)}
            </p>
          </div>
        </div>

        <div className="rounded-[10px] border border-[#dce3ea] p-4">
          <p className="text-[12px] font-medium text-[#526478]">Ghi chú</p>
          <p className="mt-1 leading-relaxed text-[#243447]">
            {contract.notes || 'Không có ghi chú.'}
          </p>
        </div>
      </div>
    </Modal>
  );
}
