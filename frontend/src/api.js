const API_BASE = "http://localhost:4000";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    const message = data && data.error ? data.error : "Request failed.";
    throw new Error(message);
  }
  return data;
}

export const api = {
  saveConfig(payload) {
    return request("/api/config", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  createCustomer(payload) {
    return request("/api/customers", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  listCustomers() {
    return request("/api/customers");
  },
  verifyCustomer(customerId, payload) {
    return request(`/api/customers/${customerId}/verify`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  addFundingSource(customerId, payload) {
    return request(`/api/customers/${customerId}/funding-sources`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  listFundingSources(customerId) {
    return request(`/api/customers/${customerId}/funding-sources`);
  },
  listMasterFundingSources() {
    return request("/api/me/funding-sources");
  },
  getMasterBalance() {
    return request("/api/me/balance");
  },
  getMasterAccount() {
    return request("/api/me");
  },
  createTransfer(payload) {
    return request("/api/transfers", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  listTransfers() {
    return request("/api/transfers");
  },
  listWebhooks() {
    return request("/api/webhooks");
  },
};

