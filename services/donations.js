const Donation = require("../models/donations");
const axios = require("axios");
const crypto = require("crypto");
const queryString = require("query-string");
const _ = require("underscore");
const APIError = require("../utils/APIError");

const getKashierBaseUrl = () => {
  if (process.env.TEST_MODE === "true") {
    return "https://test-api.kashier.io";
  }
  return process.env.KASHIER_URL || "https://test-api.kashier.io";
};

const getHttpClient = () => {
  return axios.create({
    baseURL: getKashierBaseUrl(),
    headers: {
      "Content-Type": "application/json",
      Authorization: process.env.KASHIER_SECRET_KEY,
      "api-key": process.env.KASHIER_API_KEY,
    },
  });
};

console.log("📡 Kashier Config:");
console.log("   URL:", process.env.KASHIER_URL || "https://test-api.kashier.io");
console.log("   Merchant ID:", process.env.KASHIER_MERCHANT_ID);
console.log("   API Key:", process.env.KASHIER_API_KEY?.substring(0, 10) + "...");
console.log("   Secret Key:", process.env.KASHIER_SECRET_KEY?.substring(0, 10) + "...");

const createPaymentSessionFromProvider = async (amount) => {
  const order = `DONATION-${Date.now()}`;
  const expireAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

  try {
    console.log("🔄 Creating payment session with amount:", amount);
    const httpClient = getHttpClient();
    const response = await httpClient.post("/v3/payment/sessions", {
      expireAt: expireAt,
      maxFailureAttempts: 3,
      paymentType: "credit",
      amount: amount.toString(),
      currency: "EGP",
      order: order,
      merchantId: process.env.KASHIER_MERCHANT_ID,
      merchantRedirect: "https://example.com/redirect",
      display: "en",
      type: "external",
      serverWebhook: process.env.WEBHOOK_URL,
      customer: {
        email: "donor@example.com",
        reference: `donation_${Date.now()}`,
      },
    });
    console.log("✅ Payment session created successfully");
    return response?.data;
  } catch (error) {
    console.error("❌❌ Kashier API Error:");
    console.error("   Status:", error.response?.status);
    console.error("   Message:", error.response?.statusText);
    console.error("   Data:", error.response?.data);
    console.error("   Error:", error.message);
    throw error;
  }
};

const createDonation = async (donationData) => {
  const donation = await Donation.create(donationData);
  return donation;
};

const handelWebhook = (data, signatureHeader) => {
  data.signatureKeys.sort();
  const objectSignaturePayload = _.pick(data, data.signatureKeys);
  const signaturePayload = queryString.stringify(objectSignaturePayload);
  const signature = crypto
    .createHmac("sha256", process.env.KASHIER_API_KEY)
    .update(signaturePayload)
    .digest("hex");

  return signatureHeader === signature;
};

const updateDonationStatus = async (body) => {
  const { data } = body;
  const donation = await Donation.findOne({ orderId: data.merchantOrderId });
  if (!donation) {
    throw new APIError("donation not found", 404);
  }
  const updateQuery = {
    $set: {
      status: data.status === "SUCCESS" ? "PAID" : "FAILED",
      webhookData: body,
    },
  };
  await Donation.updateOne({ _id: donation._id }, updateQuery);
};

module.exports = {
  createPaymentSessionFromProvider,
  createDonation,
  handelWebhook,
  updateDonationStatus,
};
