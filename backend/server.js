const express = require("express");
const cors = require("cors");
const dwolla = require("dwolla-v2");

const app = express();
const PORT = 4000;

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf.toString("utf8");
    },
  })
);

const config = {
  key: null,
  secret: null,
  webhookSecret: null,
  accessToken: null,
  expiresIn: null,
  tokenCreatedAt: null,
  client: null,
};

const customers = [];
const fundingSourcesByCustomer = new Map();
const transfers = [];
const webhooks = [];

const MASTER_SANDBOX_FUNDING_SOURCE = {
  routingNumber: "222222226",
  accountNumber: "123456789",
  bankAccountType: "checking",
};

function setConfig({ key, secret }) {
  config.key = key;
  config.secret = secret;
  config.webhookSecret = secret;
  config.accessToken = null;
  config.expiresIn = null;
  config.tokenCreatedAt = null;
  config.client = new dwolla.Client({
    key,
    secret,
    environment: "sandbox",
  });
}

function isTokenExpired() {
  if (!config.accessToken || !config.expiresIn || !config.tokenCreatedAt) {
    return true;
  }
  const expiryMs = config.tokenCreatedAt + config.expiresIn * 1000;
  return Date.now() > expiryMs - 30000;
}

async function getAccessToken() {
  if (!config.client || !config.key || !config.secret) {
    throw new Error("Dwolla API key/secret not configured.");
  }
  if (!isTokenExpired()) {
    return config.accessToken;
  }
  // Dwolla API call: generate application access token
  const tokenResponse = await config.client.auth.client();
  config.accessToken = tokenResponse.access_token;
  config.expiresIn = tokenResponse.expires_in;
  config.tokenCreatedAt = Date.now();
  return config.accessToken;
}

function getLocationHeader(response) {
  if (!response || !response.headers) return null;
  if (typeof response.headers.get === "function") {
    return response.headers.get("location");
  }
  return response.headers.location || response.headers.Location || null;
}

function formatDwollaError(error) {
  if (error && error.body && error.body._embedded && error.body._embedded.errors) {
    const messages = error.body._embedded.errors
      .map((err) => err.message)
      .filter(Boolean);
    if (messages.length) {
      return messages.join(" ");
    }
  }
  if (error && error.message) {
    return error.message;
  }
  return "Unknown Dwolla error.";
}

function mapTransferError(error) {
  const raw = formatDwollaError(error).toLowerCase();
  if (raw.includes("source") && raw.includes("verified")) {
    return "Source funding source is not verified.";
  }
  if (raw.includes("customer") && raw.includes("not verified")) {
    return "Customer is not verified to send transfers.";
  }
  if (raw.includes("destination") && raw.includes("verified")) {
    return "Receiver funding source is not verified.";
  }
  return formatDwollaError(error);
}

function findCustomer(customerId) {
  return customers.find((customer) => customer.customerId === customerId);
}

function saveCustomer(customer) {
  const existing = findCustomer(customer.customerId);
  if (existing) {
    Object.assign(existing, customer);
    return existing;
  }
  customers.push(customer);
  return customer;
}

async function dwollaGet(path) {
  const token = await getAccessToken();
  // Dwolla API call: GET resource
  return config.client.get(path, token);
}

async function dwollaPost(path, payload) {
  const token = await getAccessToken();
  // Dwolla API call: POST resource
  return config.client.post(path, payload, token);
}

app.post("/api/config", async (req, res) => {
  const { key, secret } = req.body || {};
  if (!key || !secret) {
    return res.status(400).json({ error: "API key and secret are required." });
  }
  try {
    setConfig({ key, secret });
    await getAccessToken();
    return res.json({ connected: true });
  } catch (error) {
    return res.status(500).json({ error: formatDwollaError(error) });
  }
});

app.post("/api/customers", async (req, res) => {
  const { firstName, lastName, email, phone, type } = req.body || {};
  if (!firstName || !lastName || !email || !phone || !type) {
    return res.status(400).json({ error: "All customer fields are required." });
  }

  const emailExists = customers.some((customer) => customer.email === email);
  if (emailExists) {
    return res.status(400).json({ error: "Email already exists." });
  }
  const phoneExists = customers.some((customer) => customer.phone === phone);
  if (phoneExists) {
    return res.status(400).json({ error: "Phone already exists." });
  }

  const payload = {
    firstName,
    lastName,
    email,
    type,
    phone,
  };

  if (type === "business") {
    payload.businessName = `${firstName} ${lastName} LLC`;
    payload.ein = "12-3456789";
    payload.controller = {
      firstName,
      lastName,
      title: "Owner",
      dateOfBirth: "1980-01-01",
      ssn: "1234",
      address: {
        address1: "99-99 33rd St",
        city: "Some City",
        stateProvinceRegion: "NY",
        postalCode: "11101",
        country: "US",
      },
    };
  }

  try {
    // Dwolla API call: create customer (201 response, follow Location header)
    const createResponse = await dwollaPost("customers", payload);
    const location = getLocationHeader(createResponse);
    if (!location) {
      return res.status(500).json({ error: "Missing Location header." });
    }
    // Dwolla API call: fetch created customer
    const customerResponse = await dwollaGet(location);
    const customerId = location.split("/").pop();
    const customer = {
      customerId,
      firstName,
      lastName,
      email,
      phone,
      type,
      status: customerResponse.body.status,
    };
    saveCustomer(customer);
    return res.status(201).json(customer);
  } catch (error) {
    return res.status(500).json({ error: formatDwollaError(error) });
  }
});

app.get("/api/customers", async (req, res) => {
  try {
    const refreshed = [];
    for (const customer of customers) {
      // Dwolla API call: refresh customer status
      const customerResponse = await dwollaGet(`customers/${customer.customerId}`);
      const updated = {
        ...customer,
        status: customerResponse.body.status,
      };
      saveCustomer(updated);
      refreshed.push(updated);
    }
    return res.json(refreshed);
  } catch (error) {
    return res.status(500).json({ error: formatDwollaError(error) });
  }
});

app.get("/api/customers/:id", async (req, res) => {
  try {
    // Dwolla API call: fetch customer
    const customerResponse = await dwollaGet(`customers/${req.params.id}`);
    return res.json(customerResponse.body);
  } catch (error) {
    return res.status(500).json({ error: formatDwollaError(error) });
  }
});

app.post("/api/customers/:id/verify", async (req, res) => {
  const {
    address1,
    address2,
    city,
    stateProvinceRegion,
    postalCode,
    dateOfBirth,
    ssn4,
  } = req.body || {};

  if (!address1 || !city || !stateProvinceRegion || !postalCode || !dateOfBirth || !ssn4) {
    return res.status(400).json({ error: "Missing verification fields." });
  }

  try {
    const payload = {
      address1,
      address2,
      city,
      stateProvinceRegion,
      postalCode,
      dateOfBirth,
      ssn: ssn4,
    };
    // Dwolla API call: update customer with KYC info
    await dwollaPost(`customers/${req.params.id}`, payload);
    // Dwolla API call: fetch updated customer
    const updatedResponse = await dwollaGet(`customers/${req.params.id}`);
    const updatedCustomer = findCustomer(req.params.id);
    if (updatedCustomer) {
      updatedCustomer.status = updatedResponse.body.status;
    }
    return res.json({ status: updatedResponse.body.status });
  } catch (error) {
    return res.status(500).json({ error: formatDwollaError(error) });
  }
});

app.post("/api/customers/:id/funding-sources", async (req, res) => {
  const { nickname } = req.body || {};
  if (!nickname) {
    return res.status(400).json({ error: "Account nickname is required." });
  }

  try {
    const payload = {
      name: nickname,
      routingNumber: MASTER_SANDBOX_FUNDING_SOURCE.routingNumber,
      accountNumber: MASTER_SANDBOX_FUNDING_SOURCE.accountNumber,
      bankAccountType: MASTER_SANDBOX_FUNDING_SOURCE.bankAccountType,
    };
    // Dwolla API call: create funding source (201 response, follow Location header)
    const createResponse = await dwollaPost(
      `customers/${req.params.id}/funding-sources`,
      payload
    );
    const location = getLocationHeader(createResponse);
    if (!location) {
      return res.status(500).json({ error: "Missing Location header." });
    }
    // Dwolla API call: fetch funding source
    const fundingSourceResponse = await dwollaGet(location);
    const fundingSourceId = location.split("/").pop();
    const entry = {
      fundingSourceId,
      name: fundingSourceResponse.body.name,
      status: fundingSourceResponse.body.status,
      href: location,
    };
    const list = fundingSourcesByCustomer.get(req.params.id) || [];
    list.push(entry);
    fundingSourcesByCustomer.set(req.params.id, list);
    return res.status(201).json(entry);
  } catch (error) {
    return res.status(500).json({ error: formatDwollaError(error) });
  }
});

app.get("/api/customers/:id/funding-sources", async (req, res) => {
  try {
    // Dwolla API call: list funding sources
    const response = await dwollaGet(`customers/${req.params.id}/funding-sources`);
    const fundingSources =
      response.body && response.body._embedded && response.body._embedded["funding-sources"]
        ? response.body._embedded["funding-sources"]
        : [];
    const normalized = fundingSources.map((source) => ({
      fundingSourceId: source.id,
      name: source.name,
      status: source.status,
      href: source._links.self.href,
    }));
    fundingSourcesByCustomer.set(req.params.id, normalized);
    return res.json(normalized);
  } catch (error) {
    return res.status(500).json({ error: formatDwollaError(error) });
  }
});

app.get("/api/me/funding-sources", async (req, res) => {
  try {
    // Dwolla API call: list master funding sources
    const response = await dwollaGet("funding-sources");
    const fundingSources =
      response.body && response.body._embedded && response.body._embedded["funding-sources"]
        ? response.body._embedded["funding-sources"]
        : [];
    const normalized = fundingSources.map((source) => ({
      fundingSourceId: source.id,
      name: source.name,
      status: source.status,
      href: source._links.self.href,
    }));
    return res.json(normalized);
  } catch (error) {
    return res.status(500).json({ error: formatDwollaError(error) });
  }
});

app.get("/api/me/balance", async (req, res) => {
  try {
    // Dwolla API call: get master balance
    const response = await dwollaGet("balance");
    return res.json(response.body);
  } catch (error) {
    return res.status(500).json({ error: formatDwollaError(error) });
  }
});

app.get("/api/me", async (req, res) => {
  try {
    // Dwolla API call: fetch API root to locate account link
    const rootResponse = await dwollaGet("/");
    const accountLink =
      rootResponse.body && rootResponse.body._links && rootResponse.body._links.account
        ? rootResponse.body._links.account.href
        : null;
    if (!accountLink) {
      return res.status(500).json({ error: "Account link not found." });
    }
    // Dwolla API call: fetch master account details
    const accountResponse = await dwollaGet(accountLink);
    const accountId = accountLink.split("/").pop();
    return res.json({
      accountId,
      status: accountResponse.body.status,
      name: accountResponse.body.name,
    });
  } catch (error) {
    return res.status(500).json({ error: formatDwollaError(error) });
  }
});

app.post("/api/transfers", async (req, res) => {
  const { sourceFundingSourceId, destinationFundingSourceId, amount, customerId } =
    req.body || {};

  if (!sourceFundingSourceId || !destinationFundingSourceId || !amount || !customerId) {
    return res.status(400).json({ error: "Missing transfer fields." });
  }

  const customer = findCustomer(customerId);
  if (!customer || customer.status !== "verified") {
    return res.status(400).json({ error: "Customer not eligible: verification pending." });
  }

  const customerSources = fundingSourcesByCustomer.get(customerId) || [];
  const destinationSource = customerSources.find(
    (source) => source.fundingSourceId === destinationFundingSourceId
  );
  if (!destinationSource || destinationSource.status !== "verified") {
    return res.status(400).json({ error: "Receiver funding source is not verified." });
  }

  try {
    // Dwolla API call: verify master funding source
    const masterResponse = await dwollaGet(`funding-sources/${sourceFundingSourceId}`);
    if (masterResponse.body.status !== "verified") {
      return res.status(400).json({ error: "Source funding source is not verified." });
    }

    // Dwolla API call: verify receiver funding source
    const destinationResponse = await dwollaGet(
      `funding-sources/${destinationFundingSourceId}`
    );
    if (destinationResponse.body.status !== "verified") {
      return res.status(400).json({ error: "Receiver funding source is not verified." });
    }

    const payload = {
      _links: {
        source: {
          href: masterResponse.body._links.self.href,
        },
        destination: {
          href: destinationResponse.body._links.self.href,
        },
      },
      amount: {
        currency: "USD",
        value: amount,
      },
    };

    // Dwolla API call: create transfer (201 response, follow Location header)
    const createResponse = await dwollaPost("transfers", payload);
    const location = getLocationHeader(createResponse);
    if (!location) {
      return res.status(500).json({ error: "Missing Location header." });
    }
    // Dwolla API call: fetch transfer
    const transferResponse = await dwollaGet(location);
    const transferId = location.split("/").pop();
    const entry = {
      transferId,
      status: transferResponse.body.status,
      amount: transferResponse.body.amount.value,
      created: transferResponse.body.created,
      customerId,
    };
    transfers.push(entry);
    return res.status(201).json(entry);
  } catch (error) {
    return res.status(500).json({ error: mapTransferError(error) });
  }
});

app.get("/api/transfers", async (req, res) => {
  try {
    const refreshed = [];
    for (const transfer of transfers) {
      // Dwolla API call: refresh transfer status
      const response = await dwollaGet(`transfers/${transfer.transferId}`);
      transfer.status = response.body.status;
      refreshed.push(transfer);
    }
    return res.json(refreshed);
  } catch (error) {
    return res.status(500).json({ error: formatDwollaError(error) });
  }
});

app.post("/api/webhooks", async (req, res) => {
  const signature = req.get("X-Dwolla-Signature");
  if (!signature) {
    return res.status(400).json({ error: "Missing X-Dwolla-Signature header." });
  }
  if (!config.webhookSecret) {
    return res.status(400).json({ error: "Webhook secret not configured." });
  }
  try {
    const isValid = dwolla.webhooks.verifySignature(
      req.rawBody,
      signature,
      config.webhookSecret
    );
    if (!isValid) {
      return res.status(401).json({ error: "Invalid webhook signature." });
    }
    const event = req.body;
    webhooks.unshift({
      id: event.id,
      topic: event.topic,
      created: event.created,
      resource: event._links && event._links.resource ? event._links.resource.href : null,
      payload: event,
    });

    if (event._links && event._links.resource && event._links.resource.href) {
      const resourceId = event._links.resource.href.split("/").pop();
      const transfer = transfers.find((item) => item.transferId === resourceId);
      if (transfer && event.topic) {
        const normalized = event.topic.replace("transfer_", "");
        transfer.status = normalized;
      }
    }
    return res.status(200).json({ received: true });
  } catch (error) {
    return res.status(500).json({ error: formatDwollaError(error) });
  }
});

app.get("/api/webhooks", (req, res) => {
  return res.json(webhooks);
});

app.get("/api/health", (req, res) => {
  return res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Dwolla sandbox backend running on http://localhost:${PORT}`);
});

