import { MOCK_EMPLOYEES } from '../data/employeesMock';
import type { ApiResponse } from '../types/common';
import type {
  CreateEmployeePayload,
  EmployeeFilterParams,
  EmployeeGender,
  EmployeeRecord,
  EmployeeRole,
  EmployeeStats,
  EmployeeStatus,
  ResetEmployeePasswordPayload,
  UpdateEmployeePayload,
} from '../types/employee';
import { ApiClientError, apiClient, isMockMode, mockDelay } from './apiClient';

interface ServerEmployeeResponse {
  maNV: string;
  ten: string;
  cccd?: string;
  mail: string;
  soDienThoai: string;
  diaChi: string;
  gioiTinh: 'NAM' | 'NU' | 'KHAC';
  ngaySinh: string;
  ngayVaoLam: string;
  soPhepNamConLai: number;
  soNguoiPhuThuoc: number;
  maPB: string;
  tenPB?: string;
  chucVu?: string;
  trangThai: 'DANG_LAM_VIEC' | 'DA_NGHI_VIEC';
  roles: Array<'EMPLOYEE' | 'MANAGER' | 'HR' | 'ACCOUNTANT' | 'ADMIN'>;
  hopDongs?: Array<{
    maHopDong: string;
    loai: string;
    ngayBatDau: string;
    ngayKetThuc: string | null;
    luongCoBan: number;
    phuCap: number;
    trangThai: string;
  }>;
  emailDeliveryStatus?: 'SENT' | 'PENDING_RETRY';
}

let mockEmployeeStore: EmployeeRecord[] = structuredClone(MOCK_EMPLOYEES);

function mapStatusLabel(status: EmployeeStatus): string {
  switch (status) {
    case 'active':
      return 'Hoạt động';
    case 'on_leave':
      return 'Đang nghỉ phép';
    case 'inactive':
      return 'Đã nghỉ việc';
  }
}

function buildInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 0) return 'NV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  const first = parts[0][0] ?? '';
  const last = parts[parts.length - 1][0] ?? '';
  return `${first}${last}`.toUpperCase();
}

function formatDateVi(isoOrDate: string): string {
  if (!isoOrDate) return '';
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(isoOrDate)) return isoOrDate;
  const d = new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function toIsoDate(value: string, fallback: string): string {
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (match) {
    return `${match[3]}-${match[2]}-${match[1]}`;
  }
  const d = new Date(trimmed);
  if (!Number.isNaN(d.getTime())) {
    return d.toISOString().slice(0, 10);
  }
  return fallback;
}

function mapServerRoleToUiRole(
  roles: ServerEmployeeResponse['roles'],
): EmployeeRole {
  if (roles.includes('ADMIN')) return 'Admin';
  if (roles.includes('ACCOUNTANT')) return 'Kế toán';
  if (roles.includes('HR')) return 'Nhân sự';
  if (roles.includes('MANAGER')) return 'Quản lý';
  return 'Nhân viên';
}

function mapUiRoleToServerRoles(
  role: EmployeeRole,
): Array<'EMPLOYEE' | 'MANAGER' | 'HR' | 'ACCOUNTANT' | 'ADMIN'> {
  switch (role) {
    case 'Admin':
      return ['ADMIN'];
    case 'Kế toán':
      return ['ACCOUNTANT'];
    case 'Nhân sự':
      return ['HR'];
    case 'Quản lý':
      return ['MANAGER'];
    default:
      return ['EMPLOYEE'];
  }
}

function mapServerGender(g: ServerEmployeeResponse['gioiTinh']): EmployeeGender {
  if (g === 'NU') return 'Nữ';
  if (g === 'KHAC') return 'Khác';
  return 'Nam';
}

function mapUiGenderToServer(g?: EmployeeGender): 'NAM' | 'NU' | 'KHAC' {
  if (g === 'Nữ') return 'NU';
  if (g === 'Khác') return 'KHAC';
  return 'NAM';
}

export function mapServerEmployeeToRecord(emp: ServerEmployeeResponse): EmployeeRecord {
  const status: EmployeeStatus =
    emp.trangThai === 'DA_NGHI_VIEC' ? 'inactive' : 'active';
  return {
    id: emp.maNV,
    code: emp.maNV,
    initials: buildInitials(emp.ten),
    fullName: emp.ten,
    phone: emp.soDienThoai,
    email: emp.mail,
    role: mapServerRoleToUiRole(emp.roles ?? ['EMPLOYEE']),
    maPB: emp.maPB,
    department: emp.tenPB ?? emp.maPB,
    jobTitle: emp.chucVu ?? 'Nhân viên',
    joinDate: formatDateVi(emp.ngayVaoLam),
    status,
    statusLabel: mapStatusLabel(status),
    dateOfBirth: formatDateVi(emp.ngaySinh),
    gender: mapServerGender(emp.gioiTinh),
    address: emp.diaChi ?? '',
    citizenId: emp.cccd ?? '',
    dependentsCount: Number(emp.soNguoiPhuThuoc ?? 0),
    remainingLeaveDays: Number(emp.soPhepNamConLai ?? 12),
    contracts: (emp.hopDongs ?? []).map((contract) => ({
      id: contract.maHopDong,
      code: contract.maHopDong,
      type: contract.loai,
      startDate: formatDateVi(contract.ngayBatDau),
      endDate: contract.ngayKetThuc ? formatDateVi(contract.ngayKetThuc) : '—',
      status: contract.trangThai,
      baseSalary: String(contract.luongCoBan),
      notes: `Phụ cấp: ${Number(contract.phuCap ?? 0).toLocaleString('vi-VN')} đ`,
    })),
    emailDeliveryStatus: emp.emailDeliveryStatus,
  };
}

function computeStats(list: EmployeeRecord[]): EmployeeStats {
  return {
    total: list.length,
    active: list.filter((emp) => emp.status === 'active').length,
    onLeave: list.filter((emp) => emp.status === 'on_leave').length,
    inactive: list.filter((emp) => emp.status === 'inactive').length,
  };
}

function resolveDepartmentCode(deptNameOrCode: string): string {
  const trimmed = deptNameOrCode.trim();
  if (!trimmed) return 'PB-HR';
  if (/^PB[-_]/i.test(trimmed)) return trimmed.toUpperCase();
  const lower = trimmed.toLowerCase();
  if (lower.includes('công nghệ') || lower.includes('it') || lower.includes('kỹ thuật')) {
    return 'PB-IT';
  }
  if (lower.includes('nhân sự') || lower.includes('hr')) return 'PB-HR';
  if (lower.includes('kinh doanh') || lower.includes('sales')) return 'PB-KD';
  if (lower.includes('kế toán') || lower.includes('tài chính')) return 'PB-KT';
  return trimmed;
}

export const employeeService = {
  async getEmployees(
    filters?: Partial<EmployeeFilterParams>,
  ): Promise<{ items: EmployeeRecord[]; stats: EmployeeStats }> {
    if (isMockMode) {
      const search = (filters?.search ?? '').trim().toLowerCase();
      const status = filters?.status ?? 'all';
      const department = filters?.department ?? 'all';
      const jobTitle = filters?.jobTitle ?? 'all';
      const role = filters?.role ?? 'all';

      const filtered = mockEmployeeStore.filter((emp) => {
        if (search) {
          const matchesSearch =
            emp.fullName.toLowerCase().includes(search) ||
            emp.code.toLowerCase().includes(search) ||
            emp.phone.toLowerCase().includes(search);
          if (!matchesSearch) return false;
        }
        if (status !== 'all' && emp.status !== status) return false;
        if (department !== 'all' && emp.department !== department) return false;
        if (jobTitle !== 'all' && emp.jobTitle !== jobTitle) return false;
        if (role !== 'all' && emp.role !== role) return false;
        return true;
      });

      return mockDelay(
        {
          items: filtered,
          stats: computeStats(mockEmployeeStore),
        },
        280,
      );
    }

    const params = new URLSearchParams();
    params.set('limit', '100');
    if (filters?.search) params.set('keyword', filters.search.trim());
    if (filters?.status && filters.status !== 'all') {
      if (filters.status === 'active') params.set('trangThai', 'DANG_LAM_VIEC');
      if (filters.status === 'inactive') params.set('trangThai', 'DA_NGHI_VIEC');
    }

    const query = params.toString();
    const res = await apiClient.get<ApiResponse<ServerEmployeeResponse[]>>(
      `/employees${query ? `?${query}` : ''}`,
    );
    const allMapped = (res.data ?? []).map(mapServerEmployeeToRecord);

    const filtered = allMapped.filter((emp) => {
      if (filters?.department && filters.department !== 'all' && emp.department !== filters.department && emp.maPB !== filters.department) {
        return false;
      }
      if (filters?.jobTitle && filters.jobTitle !== 'all' && emp.jobTitle !== filters.jobTitle) {
        return false;
      }
      if (filters?.role && filters.role !== 'all' && emp.role !== filters.role) {
        return false;
      }
      if (filters?.status === 'on_leave') {
        return false;
      }
      return true;
    });

    return {
      items: filtered,
      stats: computeStats(allMapped),
    };
  },

  async getEmployeeById(id: string): Promise<EmployeeRecord | null> {
    if (isMockMode) {
      const found = mockEmployeeStore.find((emp) => emp.id === id) ?? null;
      return mockDelay(found, 240);
    }
    const res = await apiClient.get<ApiResponse<ServerEmployeeResponse | null>>(
      `/employees/${encodeURIComponent(id)}`,
    );
    return res.data ? mapServerEmployeeToRecord(res.data) : null;
  },

  async createEmployee(payload: CreateEmployeePayload): Promise<EmployeeRecord> {
    if (isMockMode) {
      const duplicateCode = mockEmployeeStore.some(
        (emp) => emp.code.toLowerCase() === payload.code.trim().toLowerCase(),
      );
      if (duplicateCode) {
        throw new ApiClientError(
          `Mã nhân viên "${payload.code.trim()}" đã tồn tại trong hệ thống.`,
          409,
          'DUPLICATE_CODE',
        );
      }

      const newEmployee: EmployeeRecord = {
        id: `EMP-${String(mockEmployeeStore.length + 1).padStart(3, '0')}`,
        code: payload.code.trim().toUpperCase(),
        initials: buildInitials(payload.fullName),
        fullName: payload.fullName.trim(),
        phone: payload.phone.trim(),
        email: payload.email.trim(),
        role: payload.role,
        department: payload.department || 'Nhân sự',
        jobTitle: payload.jobTitle || 'Nhân viên',
        joinDate: payload.joinDate || new Date().toLocaleDateString('vi-VN'),
        status: 'active',
        statusLabel: 'Hoạt động',
        dateOfBirth: payload.dateOfBirth ?? '',
        gender: payload.gender ?? 'Nam',
        address: payload.address ?? '',
        citizenId: payload.citizenId ?? '',
        dependentsCount: payload.dependentsCount ?? 0,
        remainingLeaveDays: 12,
        contracts: [],
      };

      mockEmployeeStore = [newEmployee, ...mockEmployeeStore];
      return mockDelay(newEmployee, 360);
    }

    const todayIso = new Date().toISOString().slice(0, 10);
    const serverBody = {
      maNV: payload.code.trim().toUpperCase(),
      ten: payload.fullName.trim(),
      cccd: (payload.citizenId ?? '').trim(),
      mail: payload.email.trim().toLowerCase(),
      diaChi: (payload.address ?? '').trim(),
      gioiTinh: mapUiGenderToServer(payload.gender),
      ngaySinh: toIsoDate(payload.dateOfBirth ?? '', '1998-01-01'),
      soDienThoai: payload.phone.trim(),
      ngayVaoLam: toIsoDate(payload.joinDate, todayIso),
      soNguoiPhuThuoc: payload.dependentsCount ?? 0,
      maPB: payload.maPB?.trim() || resolveDepartmentCode(payload.department),
      roles: mapUiRoleToServerRoles(payload.role),
    };

    const res = await apiClient.post<ApiResponse<ServerEmployeeResponse>, typeof serverBody>(
      '/employees',
      serverBody,
    );
    return mapServerEmployeeToRecord(res.data);
  },

  async updateEmployee(
    id: string,
    payload: UpdateEmployeePayload,
  ): Promise<EmployeeRecord> {
    if (isMockMode) {
      const targetIndex = mockEmployeeStore.findIndex((emp) => emp.id === id);
      if (targetIndex === -1) {
        throw new ApiClientError('Không tìm thấy hồ sơ nhân viên.', 404, 'NOT_FOUND');
      }

      const current = mockEmployeeStore[targetIndex];
      const nextStatus = payload.status ?? current.status;
      const nextFullName = payload.fullName?.trim() || current.fullName;

      const updated: EmployeeRecord = {
        ...current,
        ...payload,
        fullName: nextFullName,
        initials: buildInitials(nextFullName),
        status: nextStatus,
        statusLabel: mapStatusLabel(nextStatus),
      };

      mockEmployeeStore = mockEmployeeStore.map((emp) =>
        emp.id === id ? updated : emp,
      );
      return mockDelay(updated, 320);
    }

    if (payload.status === 'on_leave') {
      throw new ApiClientError(
        'Cơ sở dữ liệu hiện chỉ hỗ trợ trạng thái đang làm việc hoặc đã nghỉ việc.',
        400,
        'UNSUPPORTED_EMPLOYEE_STATUS',
      );
    }
    const serverBody = {
      ...(payload.fullName !== undefined ? { ten: payload.fullName.trim() } : {}),
      ...(payload.citizenId !== undefined ? { cccd: payload.citizenId.trim() } : {}),
      ...(payload.email !== undefined ? { mail: payload.email.trim().toLowerCase() } : {}),
      ...(payload.phone !== undefined ? { soDienThoai: payload.phone.trim() } : {}),
      ...(payload.address !== undefined ? { diaChi: payload.address.trim() } : {}),
      ...(payload.gender !== undefined ? { gioiTinh: mapUiGenderToServer(payload.gender) } : {}),
      ...(payload.dateOfBirth !== undefined ? { ngaySinh: toIsoDate(payload.dateOfBirth, '') } : {}),
      ...(payload.joinDate !== undefined ? { ngayVaoLam: toIsoDate(payload.joinDate, '') } : {}),
      ...(payload.jobTitle !== undefined ? { chucVu: payload.jobTitle.trim() } : {}),
      ...(payload.department !== undefined ? { maPB: resolveDepartmentCode(payload.department) } : {}),
      ...(payload.role !== undefined ? { vaiTro: mapUiRoleToServerRoles(payload.role)[0] } : {}),
      ...(payload.status !== undefined ? { trangThai: payload.status === 'inactive' ? 'DA_NGHI_VIEC' : 'DANG_LAM_VIEC' } : {}),
    };
    const res = await apiClient.patch<ApiResponse<ServerEmployeeResponse>, typeof serverBody>(
      `/employees/${encodeURIComponent(id)}`,
      serverBody,
    );
    return mapServerEmployeeToRecord(res.data);
  },

  async resetEmployeePassword(
    payload: ResetEmployeePasswordPayload,
  ): Promise<{ message: string }> {
    if (isMockMode) {
      if (payload.newPassword.length < 6) {
        throw new ApiClientError(
          'Mật khẩu mới phải có tối thiểu 6 ký tự.',
          400,
          'VALIDATION_ERROR',
        );
      }
      return mockDelay(
        { message: 'Đã đặt lại mật khẩu thành công cho nhân viên.' },
        320,
      );
    }

    const res = await apiClient.post<
      ApiResponse<{ message?: string }>,
      Record<string, never>
    >(`/users/${encodeURIComponent(payload.employeeId)}/reset-password-admin`, {});
    return {
      message: res.message ?? 'Đã đặt lại mật khẩu thành công cho nhân viên.',
    };
  },
};
