import api from "./api";

const notificationServices = {
  getNotifications: () => api.get("/notifications"),

  getUnreadCount: () => api.get("/notifications/unread-count"),

  markAsRead: (id) => api.patch(`/notifications/${id}/read`),

  markAllAsRead: () => api.patch("/notifications/read-all"),

  deleteNotification: (id) => api.delete(`/notifications/${id}`),
};

export default notificationServices;