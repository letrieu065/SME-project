import { FileText, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

type PayrollNavKey = 'payroll' | 'payslips';

const NAV_ITEMS: Array<{ key: PayrollNavKey; label: string; to: string }> = [
  { key: 'payroll', label: 'Bảng lương', to: '/payroll' },
  { key: 'payslips', label: 'Phiếu lương', to: '/payroll/payslips' },
];

export function PayrollSidebar() {
  const location = useLocation();

  const isPayslips = location.pathname.startsWith('/payroll/payslips');

  return (
    <aside className="w-full shrink-0 border-b border-slate-100 bg-white px-4 py-5 lg:min-h-[calc(100vh-76px)] lg:w-[224px] lg:border-r lg:border-b-0 lg:py-7">
      <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-[#526478]">
        QUẢN LÝ TIỀN LƯƠNG
      </p>
      <nav aria-label="Danh mục tiền lương" className="flex flex-row gap-2 overflow-x-auto lg:flex-col">
        {NAV_ITEMS.map((item) => {
          const active = item.key === 'payslips' ? isPayslips : !isPayslips;
          return (
            <Link
              key={item.key}
              to={item.to}
              className={`flex h-[44px] shrink-0 items-center gap-3 rounded-[8px] px-3.5 text-[14px] transition-colors ${
                active
                  ? 'bg-[#e6f3f7] font-semibold text-[#247b95]'
                  : 'font-normal text-[#243447] hover:bg-[#f5f7fa]'
              }`}
            >
              {item.key === 'payroll' ? (
                <User
                  className={`h-[18px] w-[18px] ${active ? 'text-[#247b95]' : 'text-[#526478]'}`}
                  strokeWidth={1.9}
                />
              ) : (
                <FileText
                  className={`h-[18px] w-[18px] ${active ? 'text-[#247b95]' : 'text-[#526478]'}`}
                  strokeWidth={1.9}
                />
              )}
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
