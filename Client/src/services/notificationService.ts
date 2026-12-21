import { MOCK_NOTIFICATIONS } from '../data/notificationsMock';
import type { ApiResponse } from '../types/common';
import type { NotificationItem } from '../types/notification';
import { apiClient, isMockMode, mockDelay } from './apiClient';
import {
  applyReadState,
  markAllNotificationsAsRead,
} from './notificationReadState';

let mockNotificationStore: NotificationItem[] = structuredClone(MOCK_NOTIFICATIONS);

export const notificationService = {
  async getNotifications(): Promise<NotificationItem[]> {
    if (isMockMode) {
      return mockDelay(mockNotificationStore, 280);
    }
    const response = await apiClient.get<ApiResponse<NotificationItem[]>>('/notifications');
    return applyReadState(response.data ?? []);
  },

  async markAllAsRead(): Promise<NotificationItem[]> {
    if (isMockMode) {
      mockNotificationStore = mockNotificationStore.map((item) => ({
        ...item,
        isRead: true,
      }));
      return mockDelay(mockNotificationStore, 200);
    }
    const response = await apiClient.patch<ApiResponse<NotificationItem[]>, Record<string, never>>(
      '/notifications/read-all',
      {},
    );
    const items = applyReadState(response.data ?? []);
    markAllNotificationsAsRead(items);
    return items.map((item) => ({ ...item, isRead: true }));
  },
};
