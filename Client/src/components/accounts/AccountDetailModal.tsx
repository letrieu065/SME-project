import type { AccountRecord } from '../../types/account';
import { Modal } from '../common/Modal';

interface AccountDetailModalProps {
  isOpen: boolean;
  account: AccountRecord | null;
  onClose: () => void;
}

export function AccountDetailModal({
  isOpen,
  account,
  onClose,
}: AccountDetailModalProps) {
  if (!account) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Chi tiết tài khoản"
      subtitle={`${account.employeeName} · ${account.employeeCode}`}
      maxWidthClass="max-w-[500px]"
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
      <div className="grid grid-cols-2 gap-4 rounded-[10px] bg-[#f5f7fa] p-4 text-[14px]">
        <div>
          <p className="text-[12px] text-[#526478]">Mã nhân viên</p>
          <p className="mt-0.5 font-semibold text-[#243447]">
            {account.employeeCode}
          </p>
        </div>
        <div>
          <p className="text-[12px] text-[#526478]">Trạng thái</p>
          <p
            className={`mt-0.5 font-semibold ${
              account.status === 'active' ? 'text-[#247b95]' : 'text-[#dc5252]'
            }`}
          >
            {account.statusLabel}
          </p>
        </div>
        <div>
          <p className="text-[12px] text-[#526478]">Họ và tên</p>
          <p className="mt-0.5 font-medium text-[#243447]">
            {account.employeeName}
          </p>
        </div>
        <div>
          <p className="text-[12px] text-[#526478]">Vai trò hệ thống</p>
          <p className="mt-0.5 font-medium text-[#243447]">{account.role}</p>
        </div>
        <div>
          <p className="text-[12px] text-[#526478]">Số điện thoại</p>
          <p className="mt-0.5 text-[#243447]">{account.phone}</p>
        </div>
        <div>
          <p className="text-[12px] text-[#526478]">Email</p>
          <p className="mt-0.5 text-[#243447]">{account.email}</p>
        </div>
        <div>
          <p className="text-[12px] text-[#526478]">Phòng ban</p>
          <p className="mt-0.5 text-[#243447]">{account.department}</p>
        </div>
        <div>
          <p className="text-[12px] text-[#526478]">Ngày cập nhật</p>
          <p className="mt-0.5 text-[#243447]">{account.updatedAt}</p>
        </div>
      </div>
    </Modal>
  );
}
