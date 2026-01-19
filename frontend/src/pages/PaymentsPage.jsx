import { useEffect, useState } from "react";
import { api } from "../api.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

export default function PaymentsPage() {
  const [customers, setCustomers] = useState([]);
  const [customerSources, setCustomerSources] = useState({});
  const [masterSources, setMasterSources] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedDestinationSource, setSelectedDestinationSource] = useState("");
  const [selectedMasterSource, setSelectedMasterSource] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState(null);
  const [status, setStatus] = useState(null);

  const refreshCustomers = async () => {
    const data = await api.listCustomers();
    setCustomers(data);
    await primeCustomerSources(data);
  };

  const primeCustomerSources = async (customerList) => {
    const results = await Promise.all(
      customerList.map((customer) => api.listFundingSources(customer.customerId))
    );
    const mapped = {};
    customerList.forEach((customer, index) => {
      mapped[customer.customerId] = results[index];
    });
    setCustomerSources(mapped);
  };

  const loadMasterSources = async () => {
    const data = await api.listMasterFundingSources();
    setMasterSources(data);
  };

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.listCustomers();
        setCustomers(data);
        await primeCustomerSources(data);
        await loadMasterSources();
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, []);

  useEffect(() => {
    const loadSelectedSources = async () => {
      if (!selectedCustomer || customerSources[selectedCustomer]) return;
      try {
        const sources = await api.listFundingSources(selectedCustomer);
        setCustomerSources((prev) => ({ ...prev, [selectedCustomer]: sources }));
      } catch (err) {
        setError(err.message);
      }
    };
    loadSelectedSources();
  }, [selectedCustomer]);

  const eligibleCustomers = customers.filter((customer) => {
    if (customer.status !== "verified") return false;
    const sources = customerSources[customer.customerId] || [];
    return sources.some((source) => source.status === "verified");
  });

  const handleTransfer = async (event) => {
    event.preventDefault();
    setError(null);
    setStatus(null);
    try {
      await api.createTransfer({
        sourceFundingSourceId: selectedMasterSource,
        destinationFundingSourceId: selectedDestinationSource,
        amount,
        customerId: selectedCustomer,
      });
      setStatus("Transfer created.");
      setAmount("");
      await refreshCustomers();
    } catch (err) {
      setError(err.message);
    }
  };

  const selectedCustomerSources = selectedCustomer
    ? customerSources[selectedCustomer] || []
    : [];

  const verifiedCustomerSources = selectedCustomerSources.filter(
    (source) => source.status === "verified"
  );

  const selectedCustomerData = customers.find(
    (customer) => customer.customerId === selectedCustomer
  );
  const hasVerifiedSource = verifiedCustomerSources.length > 0;
  const showEligibilityWarning =
    selectedCustomer &&
    (!selectedCustomerData ||
      selectedCustomerData.status !== "verified" ||
      !hasVerifiedSource);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Payments</h2>
        <p className="text-sm text-slate-500">
          Pay verified customers who have at least one verified funding source.
        </p>
      </div>

      <div className="rounded-lg bg-white p-6 shadow space-y-4">
        <div>
          <h3 className="text-lg font-semibold">Step 1: Eligible Customers</h3>
          <p className="text-sm text-slate-500">
            Only verified customers appear here. If someone is missing, run verification.
          </p>
          <div className="mt-3 grid gap-2 md:grid-cols-2">
            {eligibleCustomers.map((customer) => (
              <label
                key={customer.customerId}
                className="flex items-center justify-between rounded-md border border-slate-100 px-3 py-2 text-sm"
              >
                <span>
                  {customer.firstName} {customer.lastName}
                </span>
                <input
                  type="radio"
                  name="customer"
                  value={customer.customerId}
                  checked={selectedCustomer === customer.customerId}
                  onChange={() => {
                    setSelectedCustomer(customer.customerId);
                    setSelectedDestinationSource("");
                  }}
                />
              </label>
            ))}
            {eligibleCustomers.length === 0 && (
              <p className="text-sm text-amber-600">
                Customer not eligible: verification pending.
              </p>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold">Step 2: Select Master Funding Source</h3>
          <p className="text-sm text-slate-500">
            Choose your verified funding source (master account).
          </p>
          <select
            className="mt-2 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
            value={selectedMasterSource}
            onChange={(event) => setSelectedMasterSource(event.target.value)}
          >
            <option value="">Select master funding source</option>
            {masterSources.map((source) => (
              <option key={source.fundingSourceId} value={source.fundingSourceId}>
                {source.name} ({source.status})
              </option>
            ))}
          </select>
        </div>

        <div>
          <h3 className="text-lg font-semibold">Step 3: Transfer Window</h3>
          {showEligibilityWarning && (
            <p className="text-sm text-amber-600">
              Customer not eligible: verification pending.
            </p>
          )}
          <div className="mt-2 space-y-3">
            <select
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              value={selectedDestinationSource}
              onChange={(event) => setSelectedDestinationSource(event.target.value)}
            >
              <option value="">Select worker funding source</option>
              {verifiedCustomerSources.map((source) => (
                <option key={source.fundingSourceId} value={source.fundingSourceId}>
                  {source.name} ({source.status})
                </option>
              ))}
            </select>
            <input
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              placeholder="Amount (USD)"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
            />
            <button
              onClick={handleTransfer}
              disabled={!selectedCustomer || !selectedMasterSource || !selectedDestinationSource}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-70"
            >
              Confirm payout
            </button>
          </div>
        </div>

        <ErrorBanner message={error} />
        {status && <p className="text-sm text-emerald-600">{status}</p>}
      </div>

      <div className="rounded-lg bg-white p-6 shadow">
        <h3 className="text-lg font-semibold">Eligibility Status</h3>
        <div className="mt-3 space-y-2">
          {customers.map((customer) => {
            const sources = customerSources[customer.customerId] || [];
            const verifiedSources = sources.filter((source) => source.status === "verified");
            return (
              <div
                key={customer.customerId}
                className="flex items-center justify-between rounded-md border border-slate-100 px-3 py-2 text-sm"
              >
                <span>
                  {customer.firstName} {customer.lastName}
                </span>
                <div className="flex items-center gap-2">
                  <StatusBadge value={customer.status} />
                  <span className="text-xs text-slate-500">
                    {verifiedSources.length} verified funding source(s)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

