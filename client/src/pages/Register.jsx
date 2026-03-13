import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api/client.js";
import { useToast } from "../context/ToastContext.jsx";

export const Register = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "super_admin"
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [allowPublic, setAllowPublic] = useState(false);

  useEffect(() => {
    apiFetch("/auth/config")
      .then((data) => setAllowPublic(Boolean(data.allowPublicSignup)))
      .catch(() => setAllowPublic(false));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify(form)
      });
      addToast("Account created");
      navigate("/login");
    } catch (err) {
      setError(err.message || "Registration failed");
      addToast(err.message || "Registration failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center px-4">
      <div className="card w-full max-w-md p-8">
        <p className="text-sm uppercase tracking-widest text-slate-400">GymCodex</p>
        <h1 className="mt-2 text-2xl font-display font-bold text-ink">Create super admin</h1>
        <p className="text-sm text-slate-500">
          Use this only for first-time setup. Disable public signup afterward.
        </p>

        {!allowPublic && (
          <p className="mt-4 text-sm text-ember">
            Public signup is disabled. Enable `ALLOW_PUBLIC_SIGNUP=true` in `server/.env` to create the
            first user, or create users from the Users panel after login.
          </p>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="label" htmlFor="name">Name</label>
            <input
              id="name"
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              disabled={!allowPublic}
            />
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              className="input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              disabled={!allowPublic}
            />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="input"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              disabled={!allowPublic}
            />
          </div>
          <div>
            <label className="label" htmlFor="role">Role</label>
            <select
              id="role"
              className="input"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              disabled={!allowPublic}
            >
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="trainer">Trainer</option>
              <option value="member">Member</option>
            </select>
          </div>
          {error && <p className="text-sm text-ember">{error}</p>}
          <button className="btn btn-primary w-full" type="submit" disabled={loading || !allowPublic}>
            {loading ? "Creating..." : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
};
