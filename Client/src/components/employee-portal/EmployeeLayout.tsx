import type { ReactNode } from 'react';
import type { AuthUser } from '../../types/auth';
import { EmployeeHeader } from './EmployeeHeader';
import { EmployeeSidebar } from './EmployeeSidebar';

interface EmployeeLayoutProps {
  user: AuthUser;
  onLogout: () => Promise<void>;
  children: ReactNode;
}

export function EmployeeLayout({ user, onLogout, children }: EmployeeLayoutProps) {
  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#243447]">
      <EmployeeHeader user={user} onLogout={onLogout} />
      <div className="mx-auto flex w-full max-w-[1440px] flex-col lg:flex-row">
        <EmployeeSidebar />
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-7">
          {children}
        </main>
      </div>
    </div>
  );
}
