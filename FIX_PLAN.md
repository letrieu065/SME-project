# Kế Hoạch Sửa Lỗi Tổng Hợp (`FIX_PLAN.md`)

> **Nguồn:** Tổng hợp, kiểm chứng và loại bỏ trùng lặp từ `docs/audit-backend.md`, `docs/audit-security.md`, và `docs/audit-frontend.md`.  
> **Trạng thái:** Chưa thực thi (Chỉ lập kế hoạch).

---

## Sơ Đồ Phụ Thuộc (Dependencies)

1. **Auth & Token (`Batch 1` -> `Batch 2` -> `Batch 3`):**
   - Đổi `JWT_SECRET` (`Batch 1`) và chuẩn hóa `auth.middleware.ts` + `auth.service.ts` (`Batch 2`) **trước** khi cập nhật cơ chế lưu/làm mới token và xử lý `401` ở Frontend (`Client/src/services/apiClient.ts`, `authService.ts` ở `Batch 3`).
2. **Backend API & Validation (`Batch 1` / `Batch 2`) -> Frontend Service Mapping (`Batch 3`):**
   - Sửa các lỗi schema/payload ở Backend (`attendance.service.ts`, `payroll.service.ts`, `systemConfig.service.ts`) **trước** khi thêm lớp `Server...` mapper ở Frontend (`Client/src/services/attendanceService.ts`, `Client/src/services/payrollService.ts`).
3. **Middleware & Error Handling (`Batch 1` / `Batch 2`) -> Feature Services (`Batch 2` / `Batch 3`):**
   - Sửa `rbac.middleware.ts` (`Batch 1`) và `error.middleware.ts` (`Batch 2`) để đảm bảo mọi service/route mới hoặc sửa đổi đều trả về đúng HTTP status (`400`, `403`, `404`, `409`).

---

## Batch 1: Critical (Bảo mật nghiêm trọng, sập server, mất dữ liệu)

- [x] **1.1. Thay thế `JWT_SECRET` yếu bằng khóa ngẫu nhiên mạnh**
  - **Files:** `Server/.env`, `Server/src/features/auth/auth.service.ts`
  - **Mô tả:** Thay `JWT_SECRET="Nhom11"` bằng chuỗi ngẫu nhiên tối thiểu 256-bit (32+ ký tự); thêm kiểm tra runtime `if (!JWT_SECRET)` khi khởi tạo/ký token để tránh chạy với secret rỗng.
  - **Verification:** Server khởi động thành công với secret mới; nếu xóa `JWT_SECRET` khỏi `.env`, server throw lỗi ngay lúc startup/ký token; token cũ ký bằng `"Nhom11"` bị từ chối với `401`.

- [x] **1.2. Sửa lỗi sai tên trường Prisma khi Check-out**
  - **Files:** `Server/src/features/attendance/attendance.service.ts` (L270-280)
  - **Mô tả:** Đổi `checkoutTime`, `khoangCachCheckout`, `trangThaiCheckout` thành `checkOutTime`, `khoangCachCheckOut`, `trangThaiCheckOut` khớp với `Server/prisma/schema.prisma`.
  - **Verification:** Gọi `POST /api/v1/attendance/check-out` trả về `200 OK` và cập nhật đúng các cột `checkOutTime`, `khoangCachCheckOut`, `trangThaiCheckOut` trong DB mà không gặp `PrismaClientValidationError` (500).

- [x] **1.3. Chặn `authorize([])` fail-open trong RBAC Middleware**
  - **Files:** `Server/src/middleware/rbac.middleware.ts` (L14-32)
  - **Mô tả:** Bỏ điều kiện `allowedRoles.length === 0 || ...`; bắt buộc `allowedRoles.length > 0` (fail-closed `403` hoặc throw khi khởi tạo route) và kiểm tra `Array.isArray(req.user.roles)`.
  - **Verification:** Gọi route gắn `authorize([])` với user đã đăng nhập trả về `403 Forbidden` (hoặc throw lỗi cấu hình khi boot).

- [x] **1.4. Lưu file minh chứng thực tế và giới hạn độ dài đường dẫn**
  - **Files:** `Server/src/features/request/request.service.ts` (L83), `Server/src/middleware/upload.middleware.ts` (L23)
  - **Mô tả:** Lưu `file.buffer` ra disk/object storage với tên file an toàn (<= 255 ký tự) thay vì bỏ qua buffer và lưu `file.originalname` vào `anhMinhChung` (`VarChar(255)`).
  - **Verification:** Upload file minh chứng khi tạo đơn trả về `201`, file tồn tại trên storage, và tên file gốc > 255 ký tự không gây lỗi `P2000` (500).

- [x] **1.5. Chống race condition và kiểm tra khóa kỳ công khi duyệt đơn (`reviewRequest`)**
  - **Files:** `Server/src/features/request/request.service.ts` (L162-273), `Server/src/features/request/request.routes.ts` (L29)
  - **Mô tả:** Bọc `reviewRequest` trong `$transaction`, dùng `updateMany` có điều kiện (`trangThai: 'CHO_DUYET'`, `soPhepNamConLai >= soNgayNghi`) để tránh trừ phép 2 lần/âm phép; kiểm tra `KiCong.trangThai !== 'DA_KHOA'` trước khi duyệt đơn nghỉ phép/giải trình.
  - **Verification:** Gửi 2 request duyệt cùng 1 đơn đồng thời -> chỉ 1 request thành công (`200`), request còn lại nhận `409`/`400`; duyệt đơn thuộc kỳ `DA_KHOA` bị chặn.

- [x] **1.6. Bảo vệ `calculatePayroll` khỏi ghi đè bảng lương đã duyệt/chi trả**
  - **Files:** `Server/src/features/payroll/payroll.service.ts` (L194-324)
  - **Mô tả:** Bọc trong `$transaction` với row lock (`SELECT ... FOR UPDATE` trên `ki_cong`), chặn bằng `409 Conflict` nếu kỳ đã có bản ghi `DA_DUYET` hoặc `DA_CHI_TRA`, và lưu `nguoiTinhMaNV`.
  - **Verification:** Tính lương lại trên kỳ đã `DA_DUYET`/`DA_CHI_TRA` trả về `409`; chạy đồng thời 2 request tính lương không gây sai lệch dữ liệu và ghi nhận đúng `nguoiTinhMaNV`.

---

## Batch 2: High (Lỗi logic nghiệp vụ, hỏng luồng chính, bảo mật cao)

### 2A. Hạ tầng Middleware, DB & Error Handling
- [x] **2.1. Dùng chung `Pool` duy nhất cho `PrismaPg`**
  - **Files:** `Server/src/config/prisma.ts` (L13-29)
  - **Mô tả:** Truyền trực tiếp `pool` vào `new PrismaPg(pool)` thay vì tạo pool thứ hai từ `connectionString`.
  - **Verification:** Khởi động server và kiểm tra kết nối DB hoạt động bình thường, không phát sinh pool dư thừa.

- [x] **2.2. Chuẩn hóa `auth.middleware.ts` và kiểm tra trạng thái tài khoản/nhân viên** *(Gộp Backend & Security)*
  - **Files:** `Server/src/middleware/auth.middleware.ts` (L15-82)
  - **Mô tả:** Xóa `authorize` trùng lặp không tương thích `rbac.middleware.ts`; parse `Bearer` bằng regex `/^Bearer\s+(.+)$/i`; validate `Array.isArray(decoded.roles)`; truy vấn kiểm tra trạng thái `BI_KHOA` / `DA_NGHI_VIEC` (và token revocation nếu áp dụng) khi xác thực.
  - **Verification:** Tài khoản bị khóa hoặc nhân viên đã nghỉ việc dùng JWT cũ bị từ chối với `401`/`403`; header `Authorization` sai định dạng trả về `401`.

- [x] **2.3. Hoàn thiện `error.middleware.ts` mapping lỗi Prisma/Multer/CORS**
  - **Files:** `Server/src/middleware/error.middleware.ts` (L10-105)
  - **Mô tả:** Xóa `globalErrorHandler` dư thừa; thêm guard `if (res.headersSent) return next(err)`; map `P2002` -> `409`, `P2025` -> `404`, `P2003`/`P2000` -> `400`, lỗi Multer/CORS -> `400`/`403`.
  - **Verification:** Các lỗi Prisma/Multer không còn rơi xuống `500 Internal Server Error`.

### 2B. Auth, User & Phân quyền
- [x] **2.4. Khắc phục atomic counter đăng nhập sai & cơ chế Refresh/Revoke Token** *(Gộp Backend & Security)*
  - **Files:** `Server/src/features/auth/auth.service.ts` (L16, L61-78, L98-125)
  - **Mô tả:** Dùng `{ increment: 1 }` atomic khi tăng `soLanDangNhapSai` và thay hardcode `5` bằng `MAX_FAILED_ATTEMPTS`; giảm thời hạn Access Token (15–30 phút) và bổ sung cơ chế Refresh Token / Token Blacklist khi `logout` hoặc `changePassword`.
  - **Verification:** Đăng nhập sai song song nhiều request vẫn khóa đúng ngưỡng `MAX_FAILED_ATTEMPTS`; token sau khi `logout` không thể tiếp tục gọi API được bảo vệ.

- [x] **2.5. Chặn brute-force OTP và tự mở khóa `BI_KHOA` khi `resetPassword`** *(Gộp Backend & Security)*
  - **Files:** `Server/src/features/auth/auth.service.ts` (L135-196), `Server/src/features/auth/auth.routes.ts` (L9-23)
  - **Mô tả:** Consume OTP atomic bằng `updateMany` (kiểm tra `maOTP` + hạn dùng), giới hạn số lần nhập sai OTP tối đa trên mỗi tài khoản/OTP, chặn tài khoản `BI_KHOA` tự mở khóa qua `resetPassword`, cấu hình `trust proxy` phù hợp, và không trả `500` khi lỗi SMTP ở `forgotPassword`.
  - **Verification:** Nhập sai OTP quá ngưỡng sẽ hủy OTP; tài khoản `BI_KHOA` không thể tự mở khóa bằng quên mật khẩu; dùng lại OTP đồng thời chỉ thành công 1 lần.

- [x] **2.6. Siết phân quyền quản lý tài khoản và ẩn mật khẩu mặc định**
  - **Files:** `Server/src/features/user/user.routes.ts` (L15-19), `Server/src/features/user/user.service.ts` (L70-134)
  - **Mô tả:** Chỉ cho `ADMIN` khóa/reset tài khoản `ADMIN`/`ACCOUNTANT`; chặn tự khóa chính mình (`req.user.sub === userId`); không trả plaintext `defaultPassword` trong HTTP response của `resetPasswordByAdmin`.
  - **Verification:** `HR` gọi khóa/reset `ADMIN` hoặc user tự khóa mình trả về `403`/`400`; response reset mật khẩu không chứa mật khẩu plaintext.

### 2C. Nghiệp vụ Chấm công, Đơn từ, Hợp đồng, Nhân sự, Phòng ban, Lương & Cấu hình
- [x] **2.7. Sửa lỗi `null` và đếm sai ngày công lỗi trong `attendance.service.ts`**
  - **Files:** `Server/src/features/attendance/attendance.service.ts` (L70, L346-352)
  - **Mô tả:** Guard `record.checkinTime ? new Date(record.checkinTime).toISOString() : null`; chỉ tính `CONG_LOI`/`SAI_VI_TRI` vào `soNgayCongLoi` (không đếm `NGHI_CO_PHEP`).
  - **Verification:** `getMyTimesheet` với bản ghi nghỉ phép không throw `TypeError` và không cộng nhầm vào `soNgayCongLoi`.

- [x] **2.8. Chuẩn hóa múi giờ `UTC+7` cho kỳ công mặc định và Export Excel**
  - **Files:** `Server/src/features/attendance/attendance.routes.ts` (L18, L24), `Server/src/features/attendance/attendance.validation.ts` (L63-67), `Server/src/features/export/export.service.ts` (L42-45, L117-118)
  - **Mô tả:** Dùng helper `getVnDateParts()` (`UTC+7`) thay `new Date().getMonth()/getFullYear()` ở attendance; format giờ check-in/out theo `Asia/Ho_Chi_Minh` trong `export.service.ts`.
  - **Verification:** Giờ xuất ra Excel khớp giờ VN (`UTC+7`); kỳ công mặc định đầu tháng (00:00–06:59 VN) không bị lệch về tháng trước.

- [x] **2.9. Khắc phục validation ngày, `checkPeriodNotFrozen`, và phân quyền duyệt đơn**
  - **Files:** `Server/src/features/request/request.routes.ts` (L21-24), `Server/src/features/request/request.validation.ts` (L38-54), `Server/src/features/request/request.service.ts` (L19, L62, L74-80, L109-155, L190-201)
  - **Mô tả:** Guard `req.body` trong `checkPeriodNotFrozen` và kiểm tra mọi `KiCong` giao với `[ngayBatDau, ngayKetThuc]`; ép regex `YYYY-MM-DD` và neo `+07:00` khi tính `diffHours`; validate `query.loai`, thêm phân trang cho `getPendingRequests`, và giới hạn `HR` chỉ duyệt đơn của `EMPLOYEE`.
  - **Verification:** Body rỗng hoặc ngày sai định dạng trả `400`; đơn nhiều ngày vắt qua tháng đã khóa bị chặn; `HR` chỉ duyệt đơn của `EMPLOYEE`, còn `ACCOUNTANT` không thể duyệt đơn.

- [x] **2.10. Chốt kỳ công (`freezeAttendancePeriod`) an toàn trong `$transaction`**
  - **Files:** `Server/src/features/payroll/payroll.service.ts` (L148-192)
  - **Mô tả:** Dùng `$transaction` với row lock (`FOR UPDATE` trên `ki_cong`), kiểm tra `pendingRequestsCount === 0`, `updateMany` với điều kiện `trangThai: 'MO'`, và lưu `nguoiChotMaNV`.
  - **Verification:** Gọi chốt kỳ song song chỉ thành công 1 lần; kỳ còn đơn `CHO_DUYET` bị từ chối; lưu đúng `nguoiChotMaNV`.

- [x] **2.11. Đồng bộ `systemConfig` xuống Database và siết validation số**
  - **Files:** `Server/src/features/system-config/systemConfig.service.ts` (L9-51), `Server/src/features/system-config/systemConfig.validation.ts` (L24-58, L78-94), `Server/src/features/payroll/payroll.service.ts`
  - **Mô tả:** Lưu cấu hình vào DB qua Prisma thay vì RAM và để `payroll.service.ts` đọc từ `systemConfigService`; kiểm tra `typeof raw === 'number'` (từ chối `null`, `boolean`, `[]`, `""`).
  - **Verification:** Restart server không mất cấu hình; gửi `null`/`false`/`""` trả về `400`.

- [x] **2.12. Validate `ContractType` và xử lý race condition/trùng lặp ở Contract, Department, Employee**
  - **Files:** `Server/src/features/contract/contract.validation.ts` (L26-30), `Server/src/features/contract/contract.service.ts` (L46-48, L65-105), `Server/src/features/department/department.service.ts` (L45-214), `Server/src/features/employee/employee.service.ts` (L129-170)
  - **Mô tả:** Validate `loai` bằng `z.enum(...)`; bọc `createContract` và các thao tác `department` trong `$transaction`; kiểm tra nhân viên `DA_NGHI_VIEC` / hợp đồng `HIEU_LUC` hiện hành; map `P2002` -> `409 Conflict`, `P2003` -> `404 Not Found`.
  - **Verification:** Tạo trùng hợp đồng/phòng ban/nhân viên hoặc truyền `loai` sai trả về `409`/`400` thay vì `500`.

### 2D. Frontend Responsive Navigation
- [x] **2.13. Bổ sung menu điều hướng mobile (`< 768px`) cho cả 3 cổng**
  - **Files:** `Client/src/components/layout/Header.tsx` (L144-147), `Client/src/components/employee-portal/EmployeeHeader.tsx` (L61), `Client/src/components/manager/ManagerHeader.tsx` (L128)
  - **Mô tả:** Thêm nút hamburger (`md:hidden`) và drawer/dropdown chứa đầy đủ các mục điều hướng trên màn hình nhỏ.
  - **Verification:** Trên viewport `< 768px`, người dùng mở được menu và điều hướng đầy đủ giữa các phân hệ; `npm run typecheck` pass.

---

## Batch 3: Medium (Tối ưu hiệu năng, UI/UX, bảo mật nâng cao, cleanup code)

### 3A. Backend Validation, Pagination & Security Hardening
- [x] **3.1. Sửa `validateParams` gán lại `sanitizedData` và kiểm tra magic bytes khi upload**
  - **Files:** `Server/src/middleware/validate.middleware.ts` (L63-75), `Server/src/middleware/upload.middleware.ts` (L27-33, L44-58), `Server/src/middleware/freezeGuard.middleware.ts` (L15-44)
  - **Mô tả:** Gán `Object.assign(req.params, result.sanitizedData)`; kiểm tra magic bytes + extension và map lỗi multipart malformed thành `400`; kiểm tra lại `KiCong.trangThai !== 'DA_KHOA'` bên trong `$transaction` của service.
  - **Verification:** Params được trim/chuẩn hóa; upload file giả mạo MIME hoặc multipart lỗi trả `400`.

- [x] **3.2. Siết cấu hình CORS và bảo mật mật khẩu mặc định khi tạo nhân viên**
  - **Files:** `Server/src/app.ts` (L46-59), `Server/src/features/employee/employee.service.ts` (L127)
  - **Mô tả:** Đảm bảo `allowedOrigins` tường minh từ `CLIENT_URL` ở production; cân nhắc sinh mật khẩu ngẫu nhiên hoặc gắn cờ `mustChangePassword` thay vì dùng `cccd` làm mật khẩu mặc định.
  - **Verification:** Request từ origin không hợp lệ bị chặn ở production; nhân viên mới tạo được yêu cầu đổi mật khẩu hoặc nhận mật khẩu ngẫu nhiên.

- [x] **3.3. Hoàn thiện `attendance.service.ts` (check-in/out atomic & tọa độ văn phòng)**
  - **Files:** `Server/src/features/attendance/attendance.service.ts` (L30-41, L151-178, L200-280)
  - **Mô tả:** Kiểm tra `OFFICE_LAT`/`OFFICE_LNG` khác rỗng và `Number.isFinite()`; bắt `P2002` trả `409` ở `checkIn`; dùng `updateMany` với `{ maChamCong, checkOutTime: null }` ở `checkOut`.
  - **Verification:** Check-in trùng ngày trả `409`; check-out đồng thời không ghi đè nhau.

- [x] **3.4. Hoàn thiện `auth.validation.ts` và `changePassword` status guard**
  - **Files:** `Server/src/features/auth/auth.validation.ts` (L44-52), `Server/src/features/auth/auth.service.ts` (L198-231)
  - **Mô tả:** Sửa điều kiện `confirmPassword === undefined || ...` (không bỏ qua chuỗi rỗng `""`); kiểm tra `BI_KHOA`/`DA_NGHI_VIEC` trong `changePassword`.
  - **Verification:** Gửi `confirmPassword: ""` bị từ chối `400`; tài khoản bị khóa không đổi được mật khẩu.

- [x] **3.5. Chuẩn hóa validation & phân trang cho Contract, Department, Employee, Export, Payroll, Request, SystemConfig, User**
  - **Files:**
    - `Server/src/features/contract/contract.service.ts` (L27-63, L107-147), `Server/src/features/contract/contract.validation.ts` (L38, L47-53, L66-77), `Server/prisma/schema.prisma` (L209)
    - `Server/src/features/department/department.validation.ts` (L43-53), `Server/src/features/department/department.service.ts` (L24-40, L221-245)
    - `Server/src/features/employee/employee.validation.ts` (L40-89, L148-154, L174-180), `Server/src/features/employee/employee.service.ts` (L42-44), `Server/src/features/employee/employee.controller.ts` (L30)
    - `Server/src/features/export/export.validation.ts` (L15-16, L37-45), `Server/src/features/export/export.controller.ts` (L65)
    - `Server/src/features/payroll/payroll.service.ts` (L216-222), `Server/src/features/payroll/payroll.validation.ts` (L12-25)
    - `Server/src/features/request/request.validation.ts` (L71-78), `Server/src/features/request/request.controller.ts` (L39)
    - `Server/src/features/system-config/systemConfig.validation.ts` (L60-76)
    - `Server/src/features/user/user.routes.ts` (L17-19), `Server/src/features/user/user.service.ts` (L25-134)
  - **Mô tả:** Thêm phân trang có giới hạn cho `getAllContracts`, `getAllDepartments`, `getAllUsers`; thêm `validateParams` cho `:id`; dùng regex `/^\d+$/` cho `thang`/`nam`/`page`/`limit` và `/^[A-Za-z0-9_-]{1,20}$/` cho `maNV`; đồng bộ độ dài/range với Prisma schema; kiểm tra `gioBatDauCa < gioKetThucCa`; tính lương cho cả nhân viên có `chamCongs` trong kỳ dù đã nghỉ việc/hết hạn hợp đồng.
  - **Verification:** Toàn bộ query/param sai định dạng trả về `400`; phân trang hoạt động đúng; tính lương không bỏ sót nhân viên có công trong kỳ.

### 3B. Frontend State, Routing & API Mapping *(Thực hiện sau khi Backend ổn định)*
- [x] **3.6. Xử lý `401` bằng React Router thay vì `window.location.assign('/login')`**
  - **Files:** `Client/src/services/apiClient.ts` (L54-56), `Client/src/App.tsx`
  - **Mô tả:** Phát sự kiện/callback reset `session` state trong `App.tsx` và điều hướng bằng `navigate('/login', { replace: true })` để tránh reload toàn trang.
  - **Verification:** Khi API trả `401`, app chuyển về `/login` mượt mà không reload trang.

- [ ] **3.7. Tách `Server...` interface và mapper cho `attendanceService` & `payrollService`**
  - **Files:** `Client/src/services/attendanceService.ts` (L122), `Client/src/services/payrollService.ts` (L240, L290, L320)
  - **Mô tả:** Định nghĩa `ServerShiftTemplate` và `ServerPayrollPeriodResponse` phản ánh đúng payload API và viết hàm mapper sang UI types.
  - **Verification:** `npm run typecheck` (`tsc --noEmit`) pass với Exit code 0; dữ liệu hiển thị đúng trên UI.

- [ ] **3.8. Cân nhắc chuyển lưu trữ Access Token từ `localStorage` sang `HttpOnly` Cookie**
  - **Files:** `Client/src/services/authService.ts` (L91-92), `Client/src/services/apiClient.ts` (L38, L49-50)
  - **Mô tả:** Phối hợp với cơ chế Refresh/Cookie của Backend (mục `2.4`) để giảm rủi ro XSS đọc trộm token từ `localStorage`.
  - **Verification:** Token không còn lưu dạng plaintext trong `localStorage`; luồng đăng nhập/làm mới phiên hoạt động bình thường.
