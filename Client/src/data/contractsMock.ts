import type {
  ContractRecord,
  ContractStatus,
  ContractType,
} from '../types/contract';

export const CONTRACT_TYPE_OPTIONS: ContractType[] = [
  'Xác định thời hạn',
  'Không xác định thời hạn',
  'Thử việc',
];

export const CONTRACT_STATUS_OPTIONS: Array<{
  value: ContractStatus;
  label: string;
}> = [
  { value: 'active', label: 'Đang hiệu lực' },
  { value: 'pending', label: 'Chưa hiệu lực' },
  { value: 'expired', label: 'Đã hết hạn' },
];

export const MOCK_CONTRACTS: ContractRecord[] = [
  {
    id: 'CTR-001',
    code: 'HD001',
    employeeId: 'EMP-001',
    employeeName: 'User 1',
    department: 'Nhân sự',
    type: 'Xác định thời hạn',
    startDate: '01/01/2026',
    endDate: '31/12/2026',
    status: 'active',
    statusLabel: 'Đang hiệu lực',
    baseSalary: 25000000,
    allowance: 2500000,
    notes: 'Hợp đồng lao động xác định thời hạn 12 tháng cho vị trí Quản lý Nhân sự.',
  },
  {
    id: 'CTR-002',
    code: 'HD002',
    employeeId: 'EMP-002',
    employeeName: 'User 2',
    department: 'Kế toán',
    type: 'Không xác định thời hạn',
    startDate: '01/06/2026',
    endDate: '—',
    status: 'active',
    statusLabel: 'Đang hiệu lực',
    baseSalary: 16500000,
    allowance: 1200000,
    notes: 'Hợp đồng không xác định thời hạn tại phòng Kế toán.',
  },
  {
    id: 'CTR-003',
    code: 'HD003',
    employeeId: 'EMP-003',
    employeeName: 'User 3',
    department: 'Kỹ thuật',
    type: 'Xác định thời hạn',
    startDate: '01/07/2026',
    endDate: '30/06/2027',
    status: 'active',
    statusLabel: 'Đang hiệu lực',
    baseSalary: 19000000,
    allowance: 1500000,
    notes: 'Hợp đồng kỹ sư phát triển hệ thống.',
  },
  {
    id: 'CTR-004',
    code: 'HD004',
    employeeId: 'EMP-004',
    employeeName: 'User 4',
    department: 'Kinh doanh',
    type: 'Xác định thời hạn',
    startDate: '01/01/2027',
    endDate: '31/12/2027',
    status: 'pending',
    statusLabel: 'Chưa hiệu lực',
    baseSalary: 14000000,
    allowance: 2000000,
    notes: 'Hợp đồng gia hạn năm 2027 cho chuyên viên Kinh doanh.',
  },
  {
    id: 'CTR-005',
    code: 'HD005',
    employeeId: 'EMP-005',
    employeeName: 'User 5',
    department: 'Hành chính',
    type: 'Xác định thời hạn',
    startDate: '01/01/2025',
    endDate: '31/12/2025',
    status: 'expired',
    statusLabel: 'Đã hết hạn',
    baseSalary: 12000000,
    allowance: 800000,
    notes: 'Hợp đồng đã kết thúc kỳ hạn vào 31/12/2025.',
  },
];
