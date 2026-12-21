import { useEffect, useState, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { EmployeeLayout } from './components/employee-portal/EmployeeLayout';
import { AppLayout } from './components/layout/AppLayout';
import { ManagerLayout } from './components/manager/ManagerLayout';
import { AccountsPage } from './pages/AccountsPage';
import { AttendanceLogsPage } from './pages/AttendanceLogsPage';
import { ContractsPage } from './pages/ContractsPage';
import { DashboardPage } from './pages/DashboardPage';
import { EmployeeAttendancePage } from './pages/employee/EmployeeAttendancePage';
import { EmployeeHomePage } from './pages/employee/EmployeeHomePage';
import { EmployeeNotificationsPage } from './pages/employee/EmployeeNotificationsPage';
import { EmployeePayslipPage } from './pages/employee/EmployeePayslipPage';
import { EmployeeProfilePortalPage } from './pages/employee/EmployeeProfilePortalPage';
import { EmployeeRequestsPage } from './pages/employee/EmployeeRequestsPage';
import { EmployeeProfilePage } from './pages/EmployeeProfilePage';
import { EmployeesPage } from './pages/EmployeesPage';
import { LoginPage } from './pages/LoginPage';
import { ManagerApprovalsPage } from './pages/manager/ManagerApprovalsPage';
import { ManagerEmployeesPage } from './pages/manager/ManagerEmployeesPage';
import { PayrollHistoryPage } from './pages/PayrollHistoryPage';
import { PayrollPage } from './pages/PayrollPage';
import { PayslipsPage } from './pages/PayslipsPage';
import { RequestsPage } from './pages/RequestsPage';
import { SettingsPage } from './pages/SettingsPage';
import { TimesheetPage } from './pages/TimesheetPage';
import { authService, clearStoredSession, readStoredSession } from './services/authService';
import {
  getDefaultHomeRoute,
  hasHrPortalAccess,
  hasManagementAccess,
  type AuthSession,
  type PortalRole,
} from './types/auth';

export function App() {
  const [session, setSession] = useState<AuthSession | null>(() => readStoredSession());
  const [isVerifyingSession, setIsVerifyingSession] = useState<boolean>(() => Boolean(readStoredSession()));

  useEffect(() => {
    let active = true;
    const stored = readStoredSession();
    if (!stored) {
      setIsVerifyingSession(false);
      return;
    }

    authService
      .getCurrentUser()
      .then((user) => {
        if (!active) return;
        if (!user) {
          clearStoredSession();
          setSession(null);
        } else {
          setSession({ ...stored, user });
        }
      })
      .catch(() => {
        if (!active) return;
        clearStoredSession();
        setSession(null);
      })
      .finally(() => {
        if (active) setIsVerifyingSession(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearStoredSession();
      setSession(null);
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  if (isVerifyingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f7f9] text-sm text-[#526478]">
        Đang xác thực phiên đăng nhập...
      </div>
    );
  }

  const handleLogout = async () => {
    await authService.logout();
    setSession(null);
  };

  const homeRouteForSession = (current: AuthSession | null): string => {
    if (!current) return '/login';
    return getDefaultHomeRoute(current.user.portalRole);
  };

  const renderProtected = (
    element: ReactNode,
    fullBleed = false,
    allowedRoles?: PortalRole[],
  ) => {
    if (!session) {
      return <Navigate to="/login" replace />;
    }
    const canAccess = allowedRoles
      ? allowedRoles.includes(session.user.portalRole)
      : hasHrPortalAccess(session.user.portalRole);
    if (!canAccess) {
      return <Navigate to={getDefaultHomeRoute(session.user.portalRole)} replace />;
    }
    return (
      <AppLayout user={session.user} onLogout={handleLogout} fullBleed={fullBleed}>
        {element}
      </AppLayout>
    );
  };

  const renderManagerProtected = (element: ReactNode) => {
    if (!session) {
      return <Navigate to="/login" replace />;
    }
    if (!hasManagementAccess(session.user.portalRole)) {
      return <Navigate to="/employee" replace />;
    }
    return (
      <ManagerLayout user={session.user} onLogout={handleLogout}>
        {element}
      </ManagerLayout>
    );
  };

  const renderEmployeeProtected = (element: ReactNode) => {
    if (!session) {
      return <Navigate to="/login" replace />;
    }
    return (
      <EmployeeLayout user={session.user} onLogout={handleLogout}>
        {element}
      </EmployeeLayout>
    );
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            session ? (
              <Navigate to={homeRouteForSession(session)} replace />
            ) : (
              <LoginPage onLoginSuccess={setSession} />
            )
          }
        />

        {/* HR / Admin Portal Routes (preserved 100%) */}
        <Route path="/dashboard" element={renderProtected(<DashboardPage />)} />
        <Route
          path="/employees"
          element={renderProtected(
            <EmployeesPage currentRole={session?.user.portalRole} />,
            true,
          )}
        />
        <Route
          path="/employees/contracts"
          element={renderProtected(<ContractsPage />, true)}
        />
        <Route
          path="/employees/accounts"
          element={
            session?.user.portalRole === 'ACCOUNTANT'
              ? <Navigate to="/payroll" replace />
              : renderProtected(
                  <AccountsPage currentRole={session?.user.portalRole} />,
                  true,
                )
          }
        />
        <Route
          path="/employees/:employeeId"
          element={renderProtected(
            <EmployeeProfilePage currentRole={session?.user.portalRole} />,
            true,
          )}
        />
        <Route
          path="/requests"
          element={renderProtected(
            <RequestsPage currentUserName={session?.user.fullName ?? 'User 1'} />,
          )}
        />
        <Route path="/attendance" element={<Navigate to="/attendance/logs" replace />} />
        <Route
          path="/attendance/logs"
          element={renderProtected(
            <AttendanceLogsPage currentRole={session?.user.portalRole} />,
            true,
            ['HR', 'ADMIN', 'ACCOUNTANT'],
          )}
        />
        <Route
          path="/attendance/timesheet"
          element={renderProtected(
            <TimesheetPage currentRole={session?.user.portalRole} />,
            true,
            ['HR', 'ADMIN', 'ACCOUNTANT'],
          )}
        />
        <Route
          path="/payroll"
          element={renderProtected(
            <PayrollPage currentRole={session?.user.portalRole} />,
            true,
            ['HR', 'ADMIN', 'ACCOUNTANT'],
          )}
        />
        <Route
          path="/payroll/history"
          element={renderProtected(<PayrollHistoryPage />, true, ['HR', 'ADMIN', 'ACCOUNTANT'])}
        />
        <Route
          path="/payroll/payslips"
          element={renderProtected(
            <PayslipsPage currentRole={session?.user.portalRole} />,
            true,
            ['HR', 'ADMIN', 'ACCOUNTANT'],
          )}
        />
        <Route
          path="/settings"
          element={
            session?.user.portalRole === 'ACCOUNTANT'
              ? <Navigate to="/payroll" replace />
              : renderProtected(session ? <SettingsPage currentUser={session.user} /> : null)
          }
        />

        {/* Manager Portal Routes (MANAGER / HR / ADMIN) */}
        <Route
          path="/manager"
          element={<Navigate to="/manager/approvals" replace />}
        />
        <Route
          path="/manager/approvals"
          element={renderManagerProtected(
            <ManagerApprovalsPage user={session?.user ?? null} />,
          )}
        />
        <Route
          path="/manager/employees"
          element={renderManagerProtected(
            <ManagerEmployeesPage user={session?.user ?? null} />,
          )}
        />

        {/* Employee Portal Routes (accessible to all authenticated users) */}
        <Route
          path="/employee"
          element={renderEmployeeProtected(<EmployeeHomePage />)}
        />
        <Route
          path="/employee/attendance"
          element={renderEmployeeProtected(<EmployeeAttendancePage view="clock" />)}
        />
        <Route
          path="/employee/attendance/history"
          element={renderEmployeeProtected(<EmployeeAttendancePage view="history" />)}
        />
        <Route
          path="/employee/attendance/timesheet"
          element={renderEmployeeProtected(<EmployeeAttendancePage view="timesheet" />)}
        />
        <Route
          path="/employee/requests"
          element={renderEmployeeProtected(<EmployeeRequestsPage mode="list" />)}
        />
        <Route
          path="/employee/requests/new"
          element={renderEmployeeProtected(<EmployeeRequestsPage mode="create" />)}
        />
        <Route
          path="/employee/profile"
          element={renderEmployeeProtected(
            <EmployeeProfilePortalPage section="personal" onLogout={handleLogout} />,
          )}
        />
        <Route
          path="/employee/profile/work"
          element={renderEmployeeProtected(
            <EmployeeProfilePortalPage section="work" onLogout={handleLogout} />,
          )}
        />
        <Route
          path="/employee/profile/contract"
          element={renderEmployeeProtected(
            <EmployeeProfilePortalPage section="contract" onLogout={handleLogout} />,
          )}
        />
        <Route
          path="/employee/profile/leave"
          element={renderEmployeeProtected(
            <EmployeeProfilePortalPage section="leave" onLogout={handleLogout} />,
          )}
        />
        <Route
          path="/employee/profile/security"
          element={renderEmployeeProtected(
            <EmployeeProfilePortalPage section="security" onLogout={handleLogout} />,
          )}
        />
        <Route
          path="/employee/payslips"
          element={renderEmployeeProtected(<EmployeePayslipPage />)}
        />
        <Route
          path="/employee/notifications"
          element={renderEmployeeProtected(<EmployeeNotificationsPage />)}
        />

        <Route
          path="*"
          element={<Navigate to={homeRouteForSession(session)} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
