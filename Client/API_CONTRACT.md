# PTIT HRM PC — Backend API Contract

Tài liệu mô tả đầy đủ các API Endpoint, Method, Request Payload và Response Type cho các phân quyền **HR/Giám đốc (`HR` / `DIRECTOR`)**, **Trưởng phòng (`MANAGER`)** và **Nhân viên (`EMPLOYEE`)** đang được khai báo trong `src/services/` và `src/types/`.

- **Base URL:** cấu hình qua biến môi trường `VITE_API_BASE_URL` (mặc định `http://localhost:8080/api/v1`)
- **Chế độ Mock:** điều khiển qua `VITE_USE_MOCK` (`true` dùng dữ liệu mẫu trong `src/data/`, `false` gọi trực tiếp API thật qua `src/services/apiClient.ts`)
- **Authentication Header:** `Authorization: Bearer <accessToken>`
- **Chuẩn Response Wrapper (`ApiResponse<T>`):**
  ```json
  {
    "success": true,
    "data": {},
    "message": "Optional message"
  }
  ```
- **Chuẩn Error Response (`ApiErrorPayload`):**
  ```json
  {
    "message": "Mô tả lỗi hiển thị cho người dùng",
    "code": "ERROR_CODE",
    "details": {}
  }
  ```

---

## 1. Xác thực & Thông báo chung

| Nhóm | Endpoint | Method | Request Payload | Response `data` Type | Service |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Auth | `/auth/login` | `POST` | `LoginRequest` (`{ identifier, password }`) | `AuthSession` (`{ accessToken, user: AuthUser }` — có `portalRole: 'EMPLOYEE' \| 'MANAGER' \| 'HR' \| 'DIRECTOR'`) | `authService.login` |
| Auth | `/auth/logout` | `POST` | `{}` | `null` | `authService.logout` |
| Auth | `/auth/me` | `GET` | — | `AuthUser` | `authService.getCurrentUser` |
| Auth | `/auth/forgot-password` | `POST` | `ForgotPasswordRequest` (`{ identifier }`) | `ForgotPasswordResponse` | `authService.requestPasswordReset` |
| Auth | `/auth/reset-password` | `POST` | `ResetPasswordRequest` (`{ identifier, otp, newPassword, confirmPassword }`) | `ResetPasswordResponse` (`{ message: string }`) | `authService.resetPassword` |
| Thông báo HR | `/notifications` | `GET` | — | `NotificationItem[]` | `notificationService.getNotifications` |
| Thông báo HR | `/notifications/read-all` | `PATCH` | `{}` | `NotificationItem[]` | `notificationService.markAllAsRead` |

---

## 2. Luồng HR / Quản lý (`portalRole = 'HR'`)

### 2.1 Dashboard quản lý
| Endpoint | Method | Query / Request Payload | Response `data` Type | Service |
| :--- | :--- | :--- | :--- | :--- |
| `/dashboard/overview` | `GET` | — | `DashboardOverviewData` | `dashboardService.getDashboardOverview` |
| `/dashboard/schedules` | `GET` | `?date=YYYY-MM-DD` | `CalendarShiftDetail \| null` | `dashboardService.getCalendarScheduleByDate` |

### 2.2 Nhân sự, Hợp đồng & Tài khoản
| Endpoint | Method | Query / Request Payload | Response `data` Type | Service |
| :--- | :--- | :--- | :--- | :--- |
| `/employees` | `GET` | `?search=&status=&department=&jobTitle=&role=` | `{ items: EmployeeRecord[]; stats: EmployeeStats }` | `employeeService.getEmployees` |
| `/employees/:id` | `GET` | — | `EmployeeRecord \| null` | `employeeService.getEmployeeById` |
| `/employees` | `POST` | `CreateEmployeePayload` | `EmployeeRecord` | `employeeService.createEmployee` |
| `/employees/:id` | `PATCH` | `UpdateEmployeePayload` | `EmployeeRecord` | `employeeService.updateEmployee` |
| `/employees/:id/reset-password` | `POST` | `{ newPassword: string }` | `{ message: string }` | `employeeService.resetEmployeePassword` |
| `/contracts` | `GET` | `?search=&type=&status=&department=` | `{ items: ContractRecord[]; stats: ContractStats }` | `contractService.getContracts` |
| `/contracts` | `POST` | `CreateContractPayload` | `ContractRecord` | `contractService.createContract` |
| `/contracts/:id` | `PATCH` | `UpdateContractPayload` | `ContractRecord` | `contractService.updateContract` |
| `/contracts/:id` | `DELETE` | — | `null` | `contractService.deleteContract` |
| `/accounts` | `GET` | `?search=&role=&status=` | `{ items: AccountRecord[]; stats: AccountStats }` | `accountService.getAccounts` |
| `/accounts/:id/role` | `PATCH` | `{ role: AccountRole }` | `AccountRecord` | `accountService.updateAccountRole` |
| `/accounts/:id/reset-password` | `POST` | `{ newPassword: string }` | `{ message: string }` | `accountService.resetAccountPassword` |
| `/accounts/:id/status` | `PATCH` | `{ locked: boolean }` | `AccountRecord` | `accountService.toggleAccountLock` |

### 2.3 Quản lý yêu cầu (HR/Quản lý)
| Endpoint | Method | Query / Request Payload | Response `data` Type | Service |
| :--- | :--- | :--- | :--- | :--- |
| `/requests` | `GET` | `?scope=all\|mine&search=&type=&status=` | `{ items: RequestRecord[]; stats: RequestStats }` | `requestService.getRequests` |
| `/requests` | `POST` | `CreateRequestPayload` | `RequestRecord` | `requestService.createRequest` |
| `/requests/:id/review` | `POST` | `{ decision: 'approved' \| 'rejected'; note?: string }` | `RequestRecord` | `requestService.reviewRequest` |

### 2.4 Chấm công & Bảng công (HR)
| Endpoint | Method | Query / Request Payload | Response `data` Type | Service |
| :--- | :--- | :--- | :--- | :--- |
| `/attendance/schedules` | `GET` | `?department=&search=` | `{ schedules: EmployeeWeeklySchedule[]; templates: ShiftTemplate[] }` | `attendanceService.getWeeklySchedule` |
| `/attendance/shift-templates` | `POST` | `{ code, name, startTime, endTime }` | `ShiftTemplate` | `attendanceService.createShiftTemplate` |
| `/attendance/schedules/assign` | `POST` | `{ employeeId, dayKey, shiftCode }` | `null` | `attendanceService.assignShift` |
| `/attendance/logs` | `GET` | `?onlyErrors=&search=&department=&status=` | `{ items: AttendanceLogRecord[]; stats: AttendanceLogStats }` | `attendanceService.getAttendanceLogs` |
| `/attendance/logs/:id` | `PATCH` | `{ checkIn, checkOut, note }` | `AttendanceLogRecord` | `attendanceService.adjustAttendanceLog` |
| `/attendance/timesheet` | `GET` | `?department=` | `TimesheetData` | `attendanceService.getTimesheet` |
| `/attendance/timesheet/cell` | `PATCH` | `{ employeeId, day, checkIn, checkOut }` | `TimesheetData` | `attendanceService.adjustTimesheetCell` |
| `/attendance/timesheet/lock` | `POST` | `{ force?: boolean }` | `TimesheetData` | `attendanceService.lockTimesheet` |

### 2.5 Tiền lương (HR/Kế toán)
| Endpoint | Method | Query / Request Payload | Response `data` Type | Service |
| :--- | :--- | :--- | :--- | :--- |
| `/payroll/periods/:periodKey` | `GET` | `?department=&search=` | `PayrollPeriodData` | `payrollService.getPayrollPeriod` |
| `/payroll/audit-preview` | `POST` | `PayrollAuditPreviewRequest` (`{ periodKey, department? }`) | `PayrollAuditPreviewResponse` (`{ periodKey, monthLabel, hasErrors, totalErrors, affectedEmployeeCount, items: PayrollAuditErrorItem[] }`) | `payrollService.auditPreview` |
| `/payroll/periods/:periodKey/calculate` | `POST` | `{}` | `PayrollPeriodData` | `payrollService.calculatePayroll` |
| `/payroll/periods/:periodKey/lock` | `POST` | `{}` | `PayrollPeriodData` | `payrollService.lockPayroll` |
| `/payroll/periods/:periodKey/publish` | `POST` | `{}` | `PayrollPeriodData` | `payrollService.publishPayroll` |
| `/payroll/periods/:periodKey/employees/:employeeId/adjustments` | `POST` | `{ id?, title, type: 'bonus'\|'deduction', amount, note? }` | `PayrollPeriodData` | `payrollService.saveAdjustment` |
| `/payroll/periods/:periodKey/employees/:employeeId/adjustments/:adjustmentId` | `DELETE` | — | `PayrollPeriodData` | `payrollService.deleteAdjustment` |
| `/payroll/data-issues` | `GET` | — | `PayrollDataIssue[]` | `payrollService.getDataIssues` |
| `/payroll/history` | `GET` | `?year=&status=` | `PayrollHistoryEntry[]` | `payrollService.getPayrollHistory` |

### 2.6 Cài đặt hệ thống (HR/Admin)
| Endpoint | Method | Request Payload | Response `data` Type | Service |
| :--- | :--- | :--- | :--- | :--- |
| `/settings` | `GET` | — | `SettingsBundle` | `settingsService.getSettingsBundle` |
| `/settings/account/change-password` | `POST` | `{ currentPassword, newPassword }` | `{ message: string }` | `settingsService.changeMyPassword` |
| `/settings/company` | `PUT` | `CompanyInfoSettings` | `CompanyInfoSettings` | `settingsService.saveCompanyInfo` |
| `/settings/departments` | `POST` | `{ code, name, managerName, description }` | `DepartmentRecord[]` | `settingsService.createDepartment` |
| `/settings/departments/:id` | `PATCH` | `{ code, name, managerName, description }` | `DepartmentRecord[]` | `settingsService.updateDepartment` |
| `/settings/departments/:id` | `DELETE` | — | `DepartmentRecord[]` | `settingsService.deleteDepartment` |
| `/settings/permissions` | `PUT` | `PermissionFeatureRow[]` | `PermissionFeatureRow[]` | `settingsService.savePermissions` |
| `/settings/policies/attendance` | `PUT` | `AttendancePolicySettings` | `AttendancePolicySettings` | `settingsService.saveAttendancePolicy` |
| `/settings/policies/shifts` | `POST` | `{ id?, code, name, startTime, endTime }` | `ShiftTemplate[]` | `settingsService.saveShiftTemplate` |
| `/settings/policies/shifts/:id` | `DELETE` | — | `ShiftTemplate[]` | `settingsService.deleteShiftTemplate` |
| `/settings/policies/leave` | `PUT` | `LeavePolicySettings` | `LeavePolicySettings` | `settingsService.saveLeavePolicy` |
| `/settings/policies/payroll` | `PUT` | `PayrollPolicySettings` | `PayrollPolicySettings` | `settingsService.savePayrollPolicy` |

---

## 3. Luồng Nhân viên (`portalRole = 'EMPLOYEE'`) — Endpoint cá nhân `/me/...`

Toàn bộ API luồng Nhân viên được gọi qua [employeePortalService.ts](file:///d:/figmatovite/src/services/employeePortalService.ts) và sử dụng các interface trong [employeePortal.ts](file:///d:/figmatovite/src/types/employeePortal.ts).

| Chức năng | Endpoint | Method | Request Payload | Response `data` Type | Method trong Service |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Trang chủ nhân viên | `/me/overview` | `GET` | — | `EmployeePortalOverview` | `getOverview` |
| Chấm công vào ca (GPS) | `/me/attendance/check-in` | `POST` | `GpsCheckPayload` (`{ latitude, longitude, locationLabel }`) | `TodayPersonalShift` | `checkIn` |
| Chấm công ra ca (GPS) | `/me/attendance/check-out` | `POST` | `GpsCheckPayload` (`{ latitude, longitude, locationLabel }`) | `TodayPersonalShift` | `checkOut` |
| Lịch làm việc cá nhân | `/me/attendance/schedule` | `GET` | — | `PersonalScheduleData` | `getMySchedule` |
| Lịch sử chấm công cá nhân | `/me/attendance/logs` | `GET` | — | `AttendanceLogRecord[]` | `getMyAttendanceLogs` |
| Bảng công cá nhân | `/me/attendance/timesheet` | `GET` | — | `PersonalTimesheetData` | `getMyTimesheet` |
| Danh sách đơn của tôi | `/me/requests` | `GET` | — | `RequestRecord[]` | `getMyRequests` |
| Gửi đơn yêu cầu mới | `/me/requests` | `POST` | `CreateRequestPayload` | `RequestRecord` | `createMyRequest` |
| Hồ sơ, công việc, hợp đồng, phép năm | `/me/profile` | `GET` | — | `PersonalEmployeeProfile` (`EmployeeRecord`) | `getMyProfile` |
| Cập nhật SĐT & địa chỉ | `/me/profile/contact` | `PATCH` | `UpdatePersonalContactPayload` (`{ phone, address }`) | `PersonalEmployeeProfile` | `updateMyContact` |
| Đổi mật khẩu cá nhân | `/me/security/password` | `POST` | `ChangePersonalPasswordPayload` (`{ currentPassword, newPassword }`) | `{ message: string }` | `changeMyPassword` |
| Phiếu lương cá nhân | `/me/payslips` | `GET` | `?period=YYYY-MM` | `PersonalPayslipItem` | `getMyPayslip` |
| Danh sách thông báo | `/me/notifications` | `GET` | — | `EmployeeNotificationItem[]` | `getMyNotifications` |
| Đánh dấu đã đọc thông báo | `/me/notifications/:id/read` | `PATCH` | `{}` | `EmployeeNotificationItem[]` | `markNotificationRead` |

---

## 4. Luồng Trưởng phòng / Quản lý bộ phận (`portalRole = 'MANAGER'`)

Toàn bộ API luồng Quản lý bộ phận được gọi qua [managerService.ts](file:///d:/figmatovite/src/services/managerService.ts) và tái sử dụng các interface `RequestRecord`, `RequestStats`, `ReviewRequestPayload` trong [request.ts](file:///d:/figmatovite/src/types/request.ts) cùng `EmployeeRecord`, `EmployeeStats` trong [employee.ts](file:///d:/figmatovite/src/types/employee.ts).

| Chức năng | Endpoint | Method | Query / Request Payload | Response `data` Type | Method trong Service |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Danh sách đơn phòng ban | `/manager/requests` | `GET` | `?status=pending\|all&department=` | `DepartmentRequestsResponse` (`{ department, items: RequestRecord[], stats: RequestStats }`) | `getDepartmentRequests` |
| Duyệt / từ chối đơn phòng ban | `/manager/requests/:id/review` | `POST` | `{ decision: 'approved' \| 'rejected'; note?: string }` | `RequestRecord` | `reviewDepartmentRequest` |
| Nhân viên phòng mình | `/manager/employees` | `GET` | `?search=&department=` | `DepartmentEmployeesResponse` (`{ department, items: EmployeeRecord[], stats: EmployeeStats }`) | `getDepartmentEmployees` |
