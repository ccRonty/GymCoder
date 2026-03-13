import { useEffect, useMemo, useState } from "react";
import { AppShell } from "../layouts/AppShell.jsx";
import { Modal } from "../components/Modal.jsx";
import { ConfirmDialog } from "../components/ConfirmDialog.jsx";
import { Pagination } from "../components/Pagination.jsx";
import { useResource } from "../hooks/useResource.js";
import { apiFetch, resourceApi } from "../api/client.js";

const emptyForm = {
  fullName: "",
  email: "",
  phone: "",
  trainerId: "",
  membershipPlanId: "",
  joinDate: "",
  status: "active"
};

export const Members = () => {
  const { items, loading, error, createItem, updateItem, deleteItem, load, params, setParams, total, setPage } =
    useResource("/members");
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [plans, setPlans] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [renewing, setRenewing] = useState(null);
  const [renewPlanId, setRenewPlanId] = useState("");
  const title = editing ? "Edit Member" : "Add Member";

  useEffect(() => {
    resourceApi("/plans")
      .list({ page: 1, limit: 200, status: "active" })
      .then((res) => setPlans(res.items || []))
      .catch(() => setPlans([]));
  }, []);

  useEffect(() => {
    resourceApi("/trainers")
      .list({ page: 1, limit: 200, status: "active" })
      .then((res) => setTrainers(res.items || []))
      .catch(() => setTrainers([]));
  }, []);

  const rows = useMemo(() => items, [items]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setIsOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      fullName: item.fullName || "",
      email: item.email || "",
      phone: item.phone || "",
      trainerId: item.trainerId?._id || item.trainerId || "",
      membershipPlanId: item.membershipPlanId || "",
      joinDate: item.joinDate ? item.joinDate.slice(0, 10) : "",
      status: item.status || "active"
    });
    setIsOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    const payload = { ...form };
    if (!payload.membershipPlanId) delete payload.membershipPlanId;
    if (!payload.joinDate) delete payload.joinDate;
    if (!payload.trainerId) delete payload.trainerId;
    if (editing) {
      await updateItem(editing._id, payload);
    } else {
      await createItem(payload);
    }
    setIsOpen(false);
  };

  const confirmDelete = (item) => setConfirm(item);

  const handleDelete = async () => {
    await deleteItem(confirm._id);
    setConfirm(null);
  };

  const openRenew = (item) => {
    setRenewing(item);
    setRenewPlanId(item.membershipPlanId || "");
  };

  const handleRenew = async () => {
    await apiFetch(`/members/${renewing._id}/renew`, {
      method: "POST",
      body: JSON.stringify({ membershipPlanId: renewPlanId })
    });
    setRenewing(null);
    setRenewPlanId("");
    await load();
  };

  return (
    <AppShell>
      <section className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-display font-semibold text-ink">Members</h2>
            <p className="text-sm text-slate-500">Track memberships and renewals.</p>
          </div>
          <button className="btn btn-primary" onClick={openCreate}>Add Member</button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-5">
          <input
            className="input"
            placeholder="Search name, email, plan..."
            value={params.q || ""}
            onChange={(e) => setParams((prev) => ({ ...prev, q: e.target.value, page: 1 }))}
          />
          <select
            className="input"
            value={params.status || ""}
            onChange={(e) => setParams((prev) => ({ ...prev, status: e.target.value, page: 1 }))}
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <select
            className="input"
            value={params.expiry || ""}
            onChange={(e) => setParams((prev) => ({ ...prev, expiry: e.target.value, page: 1 }))}
          >
            <option value="">All Expiry</option>
            <option value="expiring">Expiring Soon</option>
            <option value="expired">Expired</option>
          </select>
          <input
            className="input"
            type="date"
            value={params.from || ""}
            onChange={(e) => setParams((prev) => ({ ...prev, from: e.target.value, page: 1 }))}
          />
          <input
            className="input"
            type="date"
            value={params.to || ""}
            onChange={(e) => setParams((prev) => ({ ...prev, to: e.target.value, page: 1 }))}
          />
        </div>

        {error && <p className="mt-3 text-sm text-ember">{error}</p>}
        <div className="mt-4 overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="py-2 font-semibold">Name</th>
                <th className="py-2 font-semibold">Trainer</th>
                <th className="py-2 font-semibold">Plan</th>
                <th className="py-2 font-semibold">Join Date</th>
                <th className="py-2 font-semibold">End Date</th>
                <th className="py-2 font-semibold">Status</th>
                <th className="py-2 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="py-3" colSpan={7}>Loading...</td></tr>
              ) : rows.length === 0 ? (
                <tr><td className="py-3" colSpan={7}>No members yet.</td></tr>
              ) : (
                rows.map((item) => (
                  <tr key={item._id} className="border-t">
                    <td className="py-3">{item.fullName}</td>
                    <td className="py-3">{item.trainerId?.fullName || "-"}</td>
                    <td className="py-3">{item.membershipPlan || "-"}</td>
                    <td className="py-3">{item.joinDate ? item.joinDate.slice(0, 10) : "-"}</td>
                    <td className="py-3">{item.endDate ? item.endDate.slice(0, 10) : "-"}</td>
                    <td className="py-3">{item.status}</td>
                    <td className="py-3 flex gap-2">
                      <button className="btn btn-ghost" onClick={() => openEdit(item)}>Edit</button>
                      <button className="btn btn-ghost" onClick={() => openRenew(item)}>Renew</button>
                      <button className="btn btn-ghost" onClick={() => confirmDelete(item)}>Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination page={params.page} limit={params.limit} total={total} onPage={setPage} />
      </section>

      {isOpen && (
        <Modal title={title} onClose={() => setIsOpen(false)}>
          <form className="space-y-4" onSubmit={submit}>
            <div>
              <label className="label">Full Name</label>
              <input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label">Email</label>
                <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label className="label">Phone</label>
                <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label">Trainer</label>
                <select
                  className="input"
                  value={form.trainerId}
                  onChange={(e) => setForm({ ...form, trainerId: e.target.value })}
                >
                  <option value="">Select trainer</option>
                  {trainers.map((trainer) => (
                    <option key={trainer._id} value={trainer._id}>
                      {trainer.fullName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Membership Plan</label>
                <select
                  className="input"
                  value={form.membershipPlanId}
                  onChange={(e) => setForm({ ...form, membershipPlanId: e.target.value })}
                >
                  <option value="">Select plan</option>
                  {plans.map((plan) => (
                    <option key={plan._id} value={plan._id}>
                      {plan.name} ({plan.durationMonths} months) - {plan.price}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label">Join Date</label>
                <input
                  className="input"
                  type="date"
                  value={form.joinDate}
                  onChange={(e) => setForm({ ...form, joinDate: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
            <button className="btn btn-primary" type="submit">Save</button>
          </form>
        </Modal>
      )}

      {renewing && (
        <Modal title={`Renew ${renewing.fullName}`} onClose={() => setRenewing(null)}>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Renewing will start from the current end date if still active, or from today if expired.
            </p>
            <div>
              <label className="label">Plan</label>
              <select
                className="input"
                value={renewPlanId}
                onChange={(e) => setRenewPlanId(e.target.value)}
              >
                <option value="">Select plan</option>
                {plans.map((plan) => (
                  <option key={plan._id} value={plan._id}>
                    {plan.name} ({plan.durationMonths} months) - {plan.price}
                  </option>
                ))}
              </select>
            </div>
            <button className="btn btn-primary" type="button" onClick={handleRenew} disabled={!renewPlanId}>
              Renew Membership
            </button>
          </div>
        </Modal>
      )}

      {confirm && (
        <ConfirmDialog
          title="Delete member"
          message={`Delete ${confirm.fullName}? This cannot be undone.`}
          onCancel={() => setConfirm(null)}
          onConfirm={handleDelete}
        />
      )}
    </AppShell>
  );
};
