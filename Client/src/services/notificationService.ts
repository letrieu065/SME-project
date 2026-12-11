import { MOCK_NOTIFICATIONS } from '../data/notificationsMock';
import type { NotificationItem } from '../types/notification';
import { isMockMode, mockDelay } from './apiClient';

let mockNotificationStore: NotificationItem[] = structuredClone(MOCK_NOTIFICATIONS);

export const notificationService = {
  async getNotifications(): Promise<NotificationItem[]> {
    if (isMockMode) {
      return mockDelay(mockNotificationStore, 280);
    }
    return [];
  },

  async markAllAsRead(): Promise<NotificationItem[]> {
    if (isMockMode) {
      mockNotificationStore = mockNotificationStore.map((item) => ({
        ...item,
        isRead: true,
      }));
      return mockDelay(mockNotificationStore, 200);
    }
    return [];
  },
};
