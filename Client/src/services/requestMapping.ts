import type { RequestType } from '../types/request';

export type ServerRequestType =
  | 'NGHI_PHEP_NAM'
  | 'NGHI_OM'
  | 'XIN_DI_MUON_VE_SOM'
  | 'LAM_THEM_GIO_OT'
  | 'GIAI_TRINH_QUEN_CHAM_CONG';

export function mapRequestTypeToServer(type: RequestType, leaveType?: string): ServerRequestType {
  if (type === 'overtime') return 'LAM_THEM_GIO_OT';
  if (type === 'attendance_explanation') return 'GIAI_TRINH_QUEN_CHAM_CONG';
  if (leaveType?.toLowerCase().includes('ốm')) return 'NGHI_OM';
  if (leaveType?.toLowerCase().includes('muộn') || leaveType?.toLowerCase().includes('sớm')) {
    return 'XIN_DI_MUON_VE_SOM';
  }
  if (type === 'leave') return 'NGHI_PHEP_NAM';
  throw new Error('Loại đơn không được hỗ trợ bởi API backend.');
}
