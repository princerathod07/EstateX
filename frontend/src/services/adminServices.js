
import api from "./api";

const adminServices = {
  getDashboard: () => api.get("/admin/dashboard"),

  getUsers: (params = {}) =>
    api.get("/admin/users", { params }),

  updateUserStatus: (userId, isActive) =>
    api.patch(`/admin/users/${userId}/status`, { isActive }),

  getReports: (params = {}) =>
    api.get("/admin/reports", { params }),

  updateReportStatus: (reportId, status) =>
    api.patch(`/admin/reports/${reportId}/status`, { status }),
};

export default adminServices;
