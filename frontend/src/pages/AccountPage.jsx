import { useEffect, useState } from "react";
import { api } from "../api.js";
import StatusBadge from "../components/StatusBadge.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";

export default function AccountPage() {
  const [fundingSources, setFundingSources] = useState([]);
  const [balance, setBalance] = useState(null);
  const [account, setAccount] = useState(null);
  const [error, setError] = useState(null);

  const loadAccount = async () => {
    try {
      const accountInfo = await api.getMasterAccount();
      const sources = await api.listMasterFundingSources();
      const bal = await api.getMasterBalance();
      setFundingSources(sources);
      setBalance(bal);
      setAccount(accountInfo);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadAccount();
  }, []);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">My Account</h2>
        <p className="text-sm text-slate-500">
          View your Dwolla master account funding sources and balance.
        </p>
      </div>

      <div className="rounded-lg bg-white p-6 shadow space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Account Details</h3>
          <button
            onClick={loadAccount}
            className="rounded-md border border-slate-200 px-3 py-1 text-sm"
          >
            Refresh Account Status
          </button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-md border border-slate-100 p-4 text-sm">
            <p className="text-xs text-slate-500">Business Customer ID</p>
            <p className="text-lg font-semibold">{account ? account.accountId : "-"}</p>
          </div>
          <div className="rounded-md border border-slate-100 p-4 text-sm">
            <p className="text-xs text-slate-500">Verification Status</p>
            <div className="mt-1">
              <StatusBadge value={account ? account.status : "unverified"} />
            </div>
          </div>
          <div className="rounded-md border border-slate-100 p-4 text-sm">
            <p className="text-xs text-slate-500">Balance</p>
            <p className="text-lg font-semibold">
              {balance && balance.total ? `${balance.total.value} ${balance.total.currency}` : "-"}
            </p>
          </div>
          <div className="rounded-md border border-slate-100 p-4 text-sm">
            <p className="text-xs text-slate-500">Funding Sources</p>
            <p className="text-lg font-semibold">{fundingSources.length}</p>
          </div>
        </div>
        <div className="space-y-2 text-sm">
          {fundingSources.map((source) => (
            <div
              key={source.fundingSourceId}
              className="flex items-center justify-between rounded-md border border-slate-100 px-3 py-2"
            >
              <div>
                <p className="font-medium">{source.name}</p>
                <p className="text-xs text-slate-500">{source.fundingSourceId}</p>
              </div>
              <StatusBadge value={source.status} />
            </div>
          ))}
        </div>
        <ErrorBanner message={error} />
      </div>
    </section>
  );
}

