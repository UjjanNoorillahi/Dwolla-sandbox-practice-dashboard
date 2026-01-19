import { useEffect, useState } from "react";
import { api } from "../api.js";
import ErrorBanner from "../components/ErrorBanner.jsx";

export default function WebhooksPage() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState(null);

  const loadWebhooks = async () => {
    try {
      const data = await api.listWebhooks();
      setEvents(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadWebhooks();
    const timer = setInterval(loadWebhooks, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Webhooks</h2>
        <p className="text-sm text-slate-500">
          Incoming Dwolla events auto-refresh every 3 seconds.
        </p>
      </div>
      <div className="rounded-lg bg-white p-6 shadow space-y-4">
        {events.length === 0 ? (
          <p className="text-sm text-slate-500">No webhook events yet.</p>
        ) : (
          <div className="space-y-3">
            {events.map((event) => (
              <div
                key={event.id}
                className="rounded-md border border-slate-100 px-4 py-3 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">Event ID</p>
                    <p className="font-semibold">{event.id}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Type</p>
                    <p className="font-semibold">{event.topic}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Timestamp</p>
                    <p className="font-semibold">{event.created}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Resource</p>
                    <p className="font-semibold">{event.resource || "-"}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <ErrorBanner message={error} />
      </div>
    </section>
  );
}

