import api from "./api";

const siteVisitServices = {
  getSiteVisits: () => api.get("/site-visits"),

  createSiteVisit: (inquiryId, requestedAt) =>
    api.post("/site-visits", {
      inquiryId,
      requestedAt,
    }),

  respondToSiteVisit: (visitId, action, proposedAt) =>
    api.patch(`/site-visits/${visitId}/respond`, {
      action,
      proposedAt,
    }),
};

export default siteVisitServices;