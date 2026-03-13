import { useEffect, useState } from "react";
import { AppShell } from "../layouts/AppShell.jsx";
import { reportSummary } from "../api/client.js";

export const Dashboard = () => {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    reportSummary().then(setSummary).catch(() => setSummary(null));
  }, []);

  const stats = [
    { label: "Active Members", value: summary?.activeMembers ?? "--" },
    { label: "Active Subscriptions", value: summary?.activeSubscriptions ?? "--" },
    { label: "Income Total", value: summary?.incomeTotal ?? "--" },
    { label: "Net Balance", value: summary?.net ?? "--" }
  ];

  const actions = ["Add Member", "Create Trainer", "Record Income", "Pay Salary"];

  return (
    <AppShell>
      <section className="grid gap-4 md:grid-cols-2">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-6">
            <p className="text-sm font-semibold text-slate-500">{stat.label}</p>
            <p className="mt-2 text-3xl font-display font-bold text-ink">{stat.value}</p>
          </div>
        ))}
      </section>
      <section className="card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-display font-semibold text-ink">Quick Actions</h2>
            <p className="text-sm text-slate-500">Jump straight into daily operations.</p>
          </div>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {actions.map((action) => (
            <button key={action} className="btn btn-ghost justify-start" type="button">
              {action}
            </button>
          ))}
        </div>
      </section>
    </AppShell>
  );
};
