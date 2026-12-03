
import api from "./api";

const inquiryServices = {
  createInquiry: (propertyId, message) =>
    api.post(`/inquiries/${propertyId}`, { message }),

  getMyInquiries: () =>
    api.get("/inquiries/my-inquiries"),

  getReceivedInquiries: () =>
    api.get("/inquiries/received"),

  updateInquiryStatus: (inquiryId, status) =>
    api.patch(`/inquiries/${inquiryId}/status`, { status }),

  deleteInquiry: (inquiryId) =>
    api.delete(`/inquiries/${inquiryId}`),
};

export default inquiryServices;
