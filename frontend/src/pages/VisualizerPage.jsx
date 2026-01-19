export default function VisualizerPage() {
  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Visualizer</h2>
        <p className="text-sm text-slate-500">
          Simple diagrams to understand the end-to-end Dwolla flow.
        </p>
      </div>

      <div className="rounded-lg bg-white p-6 shadow space-y-6">
        <div>
          <h3 className="text-lg font-semibold">Diagram 1</h3>
          <p className="text-sm text-slate-500">Customer lifecycle and transfers.</p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            <div className="rounded-md border border-slate-200 px-4 py-2">Customer</div>
            <span className="text-slate-400">→</span>
            <div className="rounded-md border border-slate-200 px-4 py-2">KYC</div>
            <span className="text-slate-400">→</span>
            <div className="rounded-md border border-slate-200 px-4 py-2">Funding Source</div>
            <span className="text-slate-400">→</span>
            <div className="rounded-md border border-slate-200 px-4 py-2">Transfer</div>
            <span className="text-slate-400">→</span>
            <div className="rounded-md border border-slate-200 px-4 py-2">Status (Webhooks)</div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold">Diagram 2</h3>
          <p className="text-sm text-slate-500">Master account funding flow.</p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            <div className="rounded-md border border-slate-200 px-4 py-2">Master Account</div>
            <span className="text-slate-400">→</span>
            <div className="rounded-md border border-slate-200 px-4 py-2">Verified</div>
            <span className="text-slate-400">→</span>
            <div className="rounded-md border border-slate-200 px-4 py-2">Add Funding Source</div>
            <span className="text-slate-400">→</span>
            <div className="rounded-md border border-slate-200 px-4 py-2">Pay Workers</div>
          </div>
        </div>
      </div>
    </section>
  );
}

