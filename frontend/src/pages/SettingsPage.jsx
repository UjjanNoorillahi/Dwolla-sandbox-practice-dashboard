import { useState } from "react";
import { api } from "../api.js";
import ErrorBanner from "../components/ErrorBanner.jsx";

export default function SettingsPage() {
  const [key, setKey] = useState(localStorage.getItem("dwollaKey") || "");
  const [secret, setSecret] = useState(localStorage.getItem("dwollaSecret") || "");
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setStatus(null);
    setLoading(true);
    try {
      await api.saveConfig({ key, secret });
      localStorage.setItem("dwollaKey", key);
      localStorage.setItem("dwollaSecret", secret);
      setStatus("Connected to Dwolla Sandbox.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Settings</h2>
        <p className="text-sm text-slate-500">
          Enter your Dwolla sandbox API credentials. They are saved locally in this
          browser and only stored in backend memory.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="max-w-xl space-y-4 rounded-lg bg-white p-6 shadow">
        <div>
          <label className="text-sm font-medium">Dwolla API Key</label>
          <input
            className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
            value={key}
            onChange={(event) => setKey(event.target.value)}
            placeholder="key"
            required
          />
        </div>
        <div>
          <label className="text-sm font-medium">Dwolla API Secret</label>
          <input
            className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
            value={secret}
            onChange={(event) => setSecret(event.target.value)}
            placeholder="secret"
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-70"
        >
          {loading ? "Connecting..." : "Save & Connect"}
        </button>
        {status && <p className="text-sm text-emerald-600">{status}</p>}
        <ErrorBanner message={error} />
      </form>
    </section>
  );
}

