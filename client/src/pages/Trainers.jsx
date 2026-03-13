import { useMemo, useState } from "react";
import { AppShell } from "../layouts/AppShell.jsx";
import { Modal } from "../components/Modal.jsx";
import { ConfirmDialog } from "../components/ConfirmDialog.jsx";
import { Pagination } from "../components/Pagination.jsx";
import { useResource } from "../hooks/useResource.js";
import { resourceApi } from "../api/client.js";

const emptyForm = {
  fullName: "",
  email: "",
  phone: "",
  specialty: "",
  experienceYears: "",
  salaryBase: "",
  status: "active"
};

export const Trainers = () => {
  const { items, loading, error, createItem, updateItem, deleteItem, params, setParams, total, setPage } =
    useResource("/trainers");
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [members, setMembers] = useState([]);
  const [viewing, setViewing] = useState(null);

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
      specialty: item.specialty || "",
      experienceYears: item.experienceYears ?? "",
      salaryBase: item.salaryBase ?? "",
      status: item.status || "active"
    });
    setIsOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      experienceYears: form.experienceYears ? Number(form.experienceYears) : 0,
      salaryBase: form.salaryBase ? Number(form.salaryBase) : 0
    };
    if (editing) {
      await updateItem(editing._id, payload);
    } else {
      await createItem(payload);
    }
    setIsOpen(false);
  };

  const openMembers = async (trainer) => {
    const res = await resourceApi("/members").list({ trainerId: trainer._id, page: 1, limit: 200 });
    setMembers(res.items || []);
    setViewing(trainer);
  };

  return (
    <AppShell>
      <section className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-display font-semibold text-ink">Trainers</h2>
            <p className="text-sm text-slate-500">Manage trainer profiles and assignments.</p>
          </div>
          <button className="btn btn-primary" onClick={openCreate}>Add Trainer</button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <input
            className="input"
            placeholder="Search name, specialty..."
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
          <input
            className="input"
            type="date"
            value={params.from || ""}
            onChange={(e) => setParams((prev) => ({ ...prev, from: e.target.value, page: 1 }))}
          />
        </div>

        {error && <p className="mt-3 text-sm text-ember">{error}</p>}
        <div className="mt-4 overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="py-2 font-semibold">Name</th>
                <th className="py-2 font-semibold">Specialty</th>
                <th className="py-2 font-semibold">Status</th>
                <th className="py-2 font-semibold">Phone</th>
                <th className="py-2 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="py-3" colSpan={5}>Loading...</td></tr>
              ) : rows.length === 0 ? (
                <tr><td className="py-3" colSpan={5}>No trainers yet.</td></tr>
              ) : (
                rows.map((item) => (
                  <tr key={item._id} className="border-t">
                    <td className="py-3">{item.fullName}</td>
                    <td className="py-3">{item.specialty || "-"}</td>
                    <td className="py-3">{item.status}</td>
                    <td className="py-3">{item.phone || "-"}</td>
                    <td className="py-3 flex gap-2">
                      <button className="btn btn-ghost" onClick={() => openEdit(item)}>Edit</button>
                      <button className="btn btn-ghost" onClick={() => openMembers(item)}>Members</button>
                      <button className="btn btn-ghost" onClick={() => setConfirm(item)}>Delete</button>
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
        <Modal title={editing ? "Edit Trainer" : "Add Trainer"} onClose={() => setIsOpen(false)}>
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
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="label">Specialty</label>
                <input className="input" value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} />
              </div>
              <div>
                <label className="label">Experience (years)</label>
                <input className="input" type="number" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} />
              </div>
              <div>
                <label className="label">Base Salary</label>
                <input className="input" type="number" value={form.salaryBase} onChange={(e) => setForm({ ...form, salaryBase: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <button className="btn btn-primary" type="submit">Save</button>
          </form>
        </Modal>
      )}

      {viewing && (
        <Modal title={`Members under ${viewing.fullName}`} onClose={() => setViewing(null)}>
          <div className="space-y-2">
            {members.length === 0 ? (
              <p className="text-sm text-slate-600">No members assigned.</p>
            ) : (
              members.map((member) => (
                <div key={member._id} className="rounded-xl border border-slate-100 bg-white px-3 py-2 text-sm">
                  <p className="font-semibold text-ink">{member.fullName}</p>
                  <p className="text-slate-500">{member.membershipPlan || "No plan"}</p>
                </div>
              ))
            )}
          </div>
        </Modal>
      )}

      {confirm && (
        <ConfirmDialog
          title="Delete trainer"
          message={`Delete ${confirm.fullName}? This cannot be undone.`}
          onCancel={() => setConfirm(null)}
          onConfirm={async () => {
            await deleteItem(confirm._id);
            setConfirm(null);
          }}
        />
      )}
    </AppShell>
  );
};
