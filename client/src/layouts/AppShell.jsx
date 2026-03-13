import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const navItems = [
  { to: "/", label: "Dashboard" },
  { to: "/members", label: "Members" },
  { to: "/attendance", label: "Attendance" },
  { to: "/subscriptions", label: "Plans" },
  { to: "/trainers", label: "Trainers" },
  { to: "/employees", label: "Employees" },
  { to: "/salaries", label: "Salaries" },
  { to: "/invoices", label: "Invoices" },
  { to: "/income", label: "Income" },
  { to: "/expenses", label: "Expenses" },
  { to: "/reports", label: "Reports" },
  { to: "/users", label: "Users", roles: ["super_admin", "admin"] }
];

export const AppShell = ({ children }) => {
  const { user, logout } = useAuth();
  const { addToast } = useToast();

  return (
    <div className="min-h-screen gradient-bg">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-[240px_1fr]">
        <aside className="card p-5">
          <div className="mb-6">
            <p className="text-sm uppercase tracking-widest text-slate-400">GymCodex</p>
            <h1 className="text-2xl font-display font-bold text-ink">Command Center</h1>
          </div>
          <nav className="space-y-2">
            {navItems
              .filter((item) => !item.roles || item.roles.includes(user?.role))
              .map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `block rounded-xl px-3 py-2 text-sm font-semibold transition ${
                      isActive
                        ? "bg-ink text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
          </nav>
          <div className="mt-6 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
            <p className="font-semibold text-slate-700">Signed in as</p>
            <p>{user?.name}</p>
            <p className="uppercase tracking-wide">{user?.role}</p>
            <button
              onClick={async () => {
                await logout();
                addToast("Logged out");
              }}
              className="btn btn-ghost mt-3 w-full"
            >
              Sign out
            </button>
          </div>
        </aside>
        <main className="space-y-6">{children}</main>
      </div>
    </div>
  );
};
