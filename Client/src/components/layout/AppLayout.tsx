import type { ReactNode } from 'react';
import type { AuthUser } from '../../types/auth';
import { Header } from './Header';

interface AppLayoutProps {
  user: AuthUser | null;
  onLogout: () => Promise<void>;
  fullBleed?: boolean;
  children: ReactNode;
}

export function AppLayout({
  user,
  onLogout,
  fullBleed = false,
  children,
}: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-[#f5f7fa] text-[#243447]">
      <Header user={user} onLogout={onLogout} />
      <main
        className={
          fullBleed
            ? 'mx-auto w-full max-w-[1440px]'
            : 'mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-8 lg:px-10 lg:py-8'
        }
      >
        {children}
      </main>
    </div>
  );
}
