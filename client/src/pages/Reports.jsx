import { useEffect, useState } from "react";
import { AppShell } from "../layouts/AppShell.jsx";
import { reportSummary, reportSummaryCsv } from "../api/client.js";

export const Reports = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    reportSummary()
      .then(setData)
      .catch((err) => setError(err.message || "Failed to load report"));
  }, []);

  const downloadCsv = async () => {
    try {
      const blob = await reportSummaryCsv();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "report-summary.csv";
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "Failed to download CSV");
    }
  };

  return (
    <AppShell>
      <section className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-display font-semibold text-ink">Reports</h2>
            <p className="text-sm text-slate-500">Summary view of key metrics.</p>
          </div>
          <button className="btn btn-ghost" type="button" onClick={downloadCsv}>
            Download CSV
          </button>
        </div>
        {error && <p className="mt-3 text-sm text-ember">{error}</p>}
        {data && (
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-widest text-slate-400">Members</p>
              <p className="text-2xl font-display font-semibold">{data.memberCount}</p>
              <p className="text-sm text-slate-500">Active: {data.activeMembers}</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-widest text-slate-400">Subscriptions</p>
              <p className="text-2xl font-display font-semibold">{data.activeSubscriptions}</p>
              <p className="text-sm text-slate-500">Active plans</p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-widest text-slate-400">Finance</p>
              <p className="text-2xl font-display font-semibold">Net {data.net}</p>
              <p className="text-sm text-slate-500">Income {data.incomeTotal} | Expense {data.expenseTotal}</p>
            </div>
          </div>
        )}
      </section>
    </AppShell>
  );
};
