import type { RequestType } from '../../types';

export type NotificationType = 'leave_request' | 'attendance_explanation' | 'system';

export interface NotificationResponse {
  id: string;
  title: string;
  timestamp: string;
  isRead: boolean;
  type: NotificationType;
}

export interface NotificationSourceRequest {
  maDon: string;
  maNV: string;
  tenNV: string;
  loai: RequestType;
  trangThai: 'CHO_DUYET' | 'DA_DUYET' | 'TU_CHOI';
  ngayGui: Date;
  ngayDuyet: Date | null;
}
