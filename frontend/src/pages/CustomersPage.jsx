import { useEffect, useState } from "react";
import { api } from "../api.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import FundingSourceModal from "../components/FundingSourceModal.jsx";

const initialForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  type: "personal",
};

const initialKyc = {
  address1: "",
  address2: "",
  city: "",
  stateProvinceRegion: "",
  postalCode: "",
  dateOfBirth: "",
  ssn4: "",
};

export default function CustomersPage() {
  const [form, setForm] = useState(initialForm);
  const [kyc, setKyc] = useState(initialKyc);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [showFundingModal, setShowFundingModal] = useState(false);
  const [fundingSources, setFundingSources] = useState({});
  const [activeFundingCustomer, setActiveFundingCustomer] = useState(null);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState(null);

  const loadCustomers = async () => {
    try {
      const data = await api.listCustomers();
      setCustomers(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleCreate = async (event) => {
    event.preventDefault();
    setError(null);
    setStatus(null);
    try {
      await api.createCustomer(form);
      setForm(initialForm);
      setStatus("Customer created.");
      await loadCustomers();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleVerify = async (event, customerId) => {
    event.preventDefault();
    setError(null);
    setStatus(null);
    try {
      await api.verifyCustomer(customerId, kyc);
      setKyc(initialKyc);
      setSelectedCustomerId(null);
      setStatus("Verification submitted.");
      await loadCustomers();
    } catch (err) {
      setError(err.message);
    }
  };

  const openFundingModal = (customerId) => {
    setActiveFundingCustomer(customerId);
    setShowFundingModal(true);
  };

  const handleAddFunding = async (payload) => {
    setError(null);
    setStatus(null);
    try {
      await api.addFundingSource(activeFundingCustomer, payload);
      setStatus("Funding source added.");
      setShowFundingModal(false);
      await loadFundingSources(activeFundingCustomer);
    } catch (err) {
      setError(err.message);
    }
  };

  const loadFundingSources = async (customerId) => {
    try {
      const data = await api.listFundingSources(customerId);
      setFundingSources((prev) => ({ ...prev, [customerId]: data }));
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleFundingSources = async (customerId) => {
    if (fundingSources[customerId]) {
      setFundingSources((prev) => ({ ...prev, [customerId]: null }));
      return;
    }
    await loadFundingSources(customerId);
  };

  return (
    <section className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold">Customers</h2>
        <p className="text-sm text-slate-500">
          Create personal or business customers. Status values are refreshed from Dwolla.
        </p>
      </div>

      <form onSubmit={handleCreate} className="space-y-4 rounded-lg bg-white p-6 shadow">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-medium">First name</label>
            <input
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              value={form.firstName}
              onChange={(event) => setForm({ ...form, firstName: event.target.value })}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Last name</label>
            <input
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              value={form.lastName}
              onChange={(event) => setForm({ ...form, lastName: event.target.value })}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <input
              type="email"
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Phone</label>
            <input
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Type</label>
            <select
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              value={form.type}
              onChange={(event) => setForm({ ...form, type: event.target.value })}
            >
              <option value="personal">Personal</option>
              <option value="business">Business</option>
            </select>
          </div>
        </div>
        <button className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white">
          Create customer
        </button>
        {status && <p className="text-sm text-emerald-600">{status}</p>}
        <ErrorBanner message={error} />
      </form>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Customer List</h3>
          <button
            onClick={loadCustomers}
            className="rounded-md border border-slate-200 px-3 py-1 text-sm"
          >
            Refresh statuses
          </button>
        </div>
        <div className="space-y-4">
          {customers.map((customer) => (
            <div key={customer.customerId} className="rounded-lg bg-white p-5 shadow">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">Customer ID</p>
                  <p className="text-sm font-semibold">{customer.customerId}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Name</p>
                  <p className="text-sm font-semibold">
                    {customer.firstName} {customer.lastName}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Email</p>
                  <p className="text-sm font-semibold">{customer.email}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Phone</p>
                  <p className="text-sm font-semibold">{customer.phone}</p>
                </div>
                <StatusBadge value={customer.status} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() =>
                    setSelectedCustomerId(
                      selectedCustomerId === customer.customerId ? null : customer.customerId
                    )
                  }
                  className="rounded-md border border-slate-200 px-3 py-1 text-sm"
                >
                  Verify KYC
                </button>
                <button
                  onClick={() => openFundingModal(customer.customerId)}
                  className="rounded-md border border-slate-200 px-3 py-1 text-sm"
                >
                  Add Funding Source
                </button>
                <button
                  onClick={() => toggleFundingSources(customer.customerId)}
                  className="rounded-md border border-slate-200 px-3 py-1 text-sm"
                >
                  View Funding Sources
                </button>
              </div>

              {selectedCustomerId === customer.customerId && (
                <form
                  onSubmit={(event) => handleVerify(event, customer.customerId)}
                  className="mt-4 grid gap-3 rounded-md bg-slate-50 p-4 text-sm md:grid-cols-2"
                >
                  <input
                    className="rounded-md border border-slate-200 px-3 py-2"
                    placeholder="Address 1"
                    value={kyc.address1}
                    onChange={(event) => setKyc({ ...kyc, address1: event.target.value })}
                    required
                  />
                  <input
                    className="rounded-md border border-slate-200 px-3 py-2"
                    placeholder="Address 2"
                    value={kyc.address2}
                    onChange={(event) => setKyc({ ...kyc, address2: event.target.value })}
                  />
                  <input
                    className="rounded-md border border-slate-200 px-3 py-2"
                    placeholder="City"
                    value={kyc.city}
                    onChange={(event) => setKyc({ ...kyc, city: event.target.value })}
                    required
                  />
                  <input
                    className="rounded-md border border-slate-200 px-3 py-2"
                    placeholder="State"
                    value={kyc.stateProvinceRegion}
                    onChange={(event) =>
                      setKyc({ ...kyc, stateProvinceRegion: event.target.value })
                    }
                    required
                  />
                  <input
                    className="rounded-md border border-slate-200 px-3 py-2"
                    placeholder="Postal Code"
                    value={kyc.postalCode}
                    onChange={(event) => setKyc({ ...kyc, postalCode: event.target.value })}
                    required
                  />
                  <input
                    className="rounded-md border border-slate-200 px-3 py-2"
                    placeholder="Date of Birth (YYYY-MM-DD)"
                    value={kyc.dateOfBirth}
                    onChange={(event) => setKyc({ ...kyc, dateOfBirth: event.target.value })}
                    required
                  />
                  <input
                    className="rounded-md border border-slate-200 px-3 py-2"
                    placeholder="SSN4"
                    value={kyc.ssn4}
                    onChange={(event) => setKyc({ ...kyc, ssn4: event.target.value })}
                    required
                  />
                  <button className="rounded-md bg-blue-600 px-3 py-2 text-sm text-white">
                    Submit Verification
                  </button>
                </form>
              )}

              {fundingSources[customer.customerId] && (
                <div className="mt-4 space-y-2 text-sm">
                  {fundingSources[customer.customerId].length === 0 ? (
                    <p className="text-slate-500">No funding sources yet.</p>
                  ) : (
                    fundingSources[customer.customerId].map((source) => (
                      <div
                        key={source.fundingSourceId}
                        className="flex items-center justify-between rounded-md border border-slate-100 px-3 py-2"
                      >
                        <div>
                          <p className="font-medium">{source.name}</p>
                          <p className="text-xs text-slate-500">
                            {source.fundingSourceId}
                          </p>
                        </div>
                        <StatusBadge value={source.status} />
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <FundingSourceModal
        open={showFundingModal}
        onClose={() => setShowFundingModal(false)}
        onSubmit={handleAddFunding}
      />
    </section>
  );
}

