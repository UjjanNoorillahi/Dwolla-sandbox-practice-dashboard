import { useEffect, useState } from "react";
import { api } from "../api.js";
import StatusBadge from "../components/StatusBadge.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";

export default function TransfersPage() {
  const [transfers, setTransfers] = useState([]);
  const [error, setError] = useState(null);

  const loadTransfers = async () => {
    try {
      const data = await api.listTransfers();
      setTransfers(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadTransfers();
    const timer = setInterval(loadTransfers, 2500);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Transfers</h2>
        <p className="text-sm text-slate-500">
          Transfer statuses refresh every 2-3 seconds and update from webhooks.
        </p>
      </div>

      <div className="rounded-lg bg-white p-6 shadow space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Transfer List</h3>
          <button
            onClick={loadTransfers}
            className="rounded-md border border-slate-200 px-3 py-1 text-sm"
          >
            Refresh now
          </button>
        </div>

        {transfers.length === 0 ? (
          <p className="text-sm text-slate-500">No transfers yet.</p>
        ) : (
          <div className="space-y-3">
            {transfers.map((transfer) => (
              <div
                key={transfer.transferId}
                className="flex flex-wrap items-center justify-between rounded-md border border-slate-100 px-4 py-3 text-sm"
              >
                <div>
                  <p className="text-xs text-slate-500">Transfer ID</p>
                  <p className="font-semibold">{transfer.transferId}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Amount</p>
                  <p className="font-semibold">${transfer.amount}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Created</p>
                  <p className="font-semibold">{transfer.created}</p>
                </div>
                <StatusBadge value={transfer.status} />
              </div>
            ))}
          </div>
        )}
        <ErrorBanner message={error} />
      </div>
    </section>
  );
}

