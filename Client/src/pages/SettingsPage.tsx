import { CheckCircle2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import {
  AccountSettingsPanel,
  CompanySettingsPanel,
  DepartmentsSettingsPanel,
  PermissionsSettingsPanel,
} from '../components/settings/SettingsOrgPanels';
import {
  ActivityLogsPanel,
  AttendancePolicyPanel,
  LeavePolicyPanel,
  PayrollPolicyPanel,
} from '../components/settings/SettingsPolicyPanels';
import { SettingsSidebar } from '../components/settings/SettingsSidebar';
import { settingsService } from '../services/settingsService';
import type { AuthUser } from '../types/auth';
import type { AsyncStatus } from '../types/common';
import type { SettingsBundle, SettingsSectionKey } from '../types/settings';

interface SettingsPageProps {
  currentUser: AuthUser;
}

export function SettingsPage({ currentUser }: SettingsPageProps) {
  const [activeKey, setActiveKey] = useState<SettingsSectionKey>('account');
  const [bundle, setBundle] = useState<SettingsBundle | null>(null);
  const [status, setStatus] = useState<AsyncStatus>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string>('');

  const loadSettings = useCallback(async () => {
    setStatus('loading');
    setErrorMessage('');
    try {
      const data = await settingsService.getSettingsBundle();
      setBundle(data);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Không thể tải cấu hình hệ thống.',
      );
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(''), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  return (
    <div className="flex flex-col gap-5">
      {toastMessage ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[10px] border border-[#49a5c1]/30 bg-[#e6faff] px-4 py-2.5 text-[14px] font-medium text-[#247b95]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      ) : null}

      {status === 'loading' ? (
        <LoadingState variant="page" label="Đang tải cấu hình cài đặt..." />
      ) : status === 'error' || !bundle ? (
        <ErrorState
          title="Không thể tải trang cài đặt"
          message={errorMessage}
          onRetry={loadSettings}
        />
      ) : (
        <div className="flex flex-col items-start gap-6 lg:flex-row">
          <SettingsSidebar activeKey={activeKey} onSelect={setActiveKey} />

          <div className="w-full flex-1 rounded-[14px] bg-white p-6 shadow-[0_1px_2px_rgba(36,52,71,0.03)]">
            {activeKey === 'account' ? (
              <AccountSettingsPanel
                user={currentUser}
                onChangePassword={async (payload) => {
                  const res = await settingsService.changeMyPassword(payload);
                  setToastMessage(res.message);
                }}
              />
            ) : null}

            {activeKey === 'company' ? (
              <CompanySettingsPanel
                company={bundle.company}
                onSave={async (company) => {
                  const saved = await settingsService.saveCompanyInfo(company);
                  setBundle({ ...bundle, company: saved });
                  setToastMessage('Đã lưu thông tin công ty.');
                }}
              />
            ) : null}

            {activeKey === 'departments' ? (
              <DepartmentsSettingsPanel
                departments={bundle.departments}
                onCreate={async (payload) => {
                  const departments = await settingsService.createDepartment(payload);
                  setBundle({ ...bundle, departments });
                  setToastMessage('Đã thêm phòng ban mới.');
                }}
                onUpdate={async (id, payload) => {
                  const departments = await settingsService.updateDepartment(id, payload);
                  setBundle({ ...bundle, departments });
                  setToastMessage('Đã cập nhật phòng ban.');
                }}
                onDelete={async (id) => {
                  const departments = await settingsService.deleteDepartment(id);
                  setBundle({ ...bundle, departments });
                  setToastMessage('Đã xóa phòng ban.');
                }}
              />
            ) : null}

            {activeKey === 'permissions' ? (
              <PermissionsSettingsPanel
                roles={bundle.roles}
                permissions={bundle.permissions}
                onSavePermissions={async (rows) => {
                  const saved = await settingsService.savePermissions(rows);
                  setBundle({ ...bundle, permissions: saved });
                  setToastMessage('Đã lưu cấu hình phân quyền.');
                }}
              />
            ) : null}

            {activeKey === 'attendance_policy' ? (
              <AttendancePolicyPanel
                policy={bundle.attendancePolicy}
                onSavePolicy={async (policy) => {
                  const saved = await settingsService.saveAttendancePolicy(policy);
                  setBundle({ ...bundle, attendancePolicy: saved });
                  setToastMessage('Đã lưu quy định chấm công.');
                }}
                onSaveShift={async (shift) => {
                  const shiftTemplates = await settingsService.saveShiftTemplate(shift);
                  setBundle({
                    ...bundle,
                    attendancePolicy: {
                      ...bundle.attendancePolicy,
                      shiftTemplates,
                    },
                  });
                  setToastMessage('Đã lưu mẫu ca làm.');
                }}
                onDeleteShift={async (id) => {
                  const shiftTemplates = await settingsService.deleteShiftTemplate(id);
                  setBundle({
                    ...bundle,
                    attendancePolicy: {
                      ...bundle.attendancePolicy,
                      shiftTemplates,
                    },
                  });
                  setToastMessage('Đã xóa mẫu ca làm.');
                }}
              />
            ) : null}

            {activeKey === 'leave_policy' ? (
              <LeavePolicyPanel
                policy={bundle.leavePolicy}
                onSave={async (policy) => {
                  const saved = await settingsService.saveLeavePolicy(policy);
                  setBundle({ ...bundle, leavePolicy: saved });
                  setToastMessage('Đã lưu quy định nghỉ phép.');
                }}
              />
            ) : null}

            {activeKey === 'payroll_policy' ? (
              <PayrollPolicyPanel
                policy={bundle.payrollPolicy}
                onSave={async (policy) => {
                  const saved = await settingsService.savePayrollPolicy(policy);
                  setBundle({ ...bundle, payrollPolicy: saved });
                  setToastMessage('Đã lưu chính sách tiền lương.');
                }}
              />
            ) : null}

            {activeKey === 'activity_logs' ? (
              <ActivityLogsPanel logs={bundle.activityLogs} />
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
