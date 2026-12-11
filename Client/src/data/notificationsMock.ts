import type { NotificationItem } from '../types/notification';

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'NTF-001',
    title: 'User 2 gửi đơn xin nghỉ phép',
    timestamp: '03/12/2026 · 08:45',
    isRead: false,
    type: 'leave_request',
  },
  {
    id: 'NTF-002',
    title: 'User 3 gửi yêu cầu giải trình công',
    timestamp: '03/12/2026 · 08:12',
    isRead: false,
    type: 'attendance_explanation',
  },
];
