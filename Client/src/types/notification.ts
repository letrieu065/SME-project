export type NotificationType = 'leave_request' | 'attendance_explanation' | 'system';

export interface NotificationItem {
  id: string;
  title: string;
  timestamp: string;
  isRead: boolean;
  type: NotificationType;
}
