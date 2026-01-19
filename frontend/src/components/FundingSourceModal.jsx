import { useState } from "react";

export default function FundingSourceModal({ open, onClose, onSubmit }) {
  const [nickname, setNickname] = useState("");

  if (!open) return null;

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit({ nickname });
    setNickname("");
  };

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-900/30">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Add Funding Source</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-2 text-slate-500 hover:text-slate-800"
          >
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Account Nickname</label>
            <input
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              placeholder="Primary Checking"
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-200 px-4 py-2 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-blue-600 px-4 py-2 text-sm text-white"
            >
              Create Funding Source
            </button>
          </div>
        </form>
        <p className="mt-3 text-xs text-slate-500">
          Uses sandbox instant verification with Dwolla test routing/account numbers.
        </p>
      </div>
    </div>
  );
}

