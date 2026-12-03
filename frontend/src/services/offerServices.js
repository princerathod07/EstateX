import api from "./api";

const offerServices = {
  getOffers: () => api.get("/offers"),

  createOffer: (inquiryId, amount) =>
    api.post("/offers", {
      inquiryId,
      amount,
    }),

  respondToOffer: (offerId, action, counterAmount) =>
    api.patch(`/offers/${offerId}/respond`, {
      action,
      counterAmount,
    }),
};

export default offerServices;