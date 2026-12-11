import type { ReactNode } from 'react';
import type { AuthUser } from '../../types/auth';
import { ManagerHeader } from './ManagerHeader';

interface ManagerLayoutProps {
  user: AuthUser | null;
  onLogout: () => Promise<void>;
  children: ReactNode;
}

export function ManagerLayout({ user, onLogout, children }: ManagerLayoutProps) {
  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#243447]">
      <ManagerHeader user={user} onLogout={onLogout} />
      <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-8 lg:px-10 lg:py-7">
        {children}
      </main>
    </div>
  );
}
