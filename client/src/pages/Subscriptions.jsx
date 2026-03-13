import { useState } from "react";
import { AppShell } from "../layouts/AppShell.jsx";
import { Modal } from "../components/Modal.jsx";
import { ConfirmDialog } from "../components/ConfirmDialog.jsx";
import { Pagination } from "../components/Pagination.jsx";
import { useResource } from "../hooks/useResource.js";

const emptyForm = {
  name: "",
  price: "",
  durationMonths: "",
  status: "active",
  description: ""
};

export const Subscriptions = () => {
  const { items, loading, error, createItem, updateItem, deleteItem, params, setParams, total, setPage } =
    useResource("/plans");
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setIsOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      name: item.name || "",
      price: item.price ?? "",
      durationMonths: item.durationMonths ?? "",
      status: item.status || "active",
      description: item.description || ""
    });
    setIsOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      price: Number(form.price),
      durationMonths: Number(form.durationMonths)
    };
    if (!payload.description) delete payload.description;
    if (editing) {
      await updateItem(editing._id, payload);
    } else {
      await createItem(payload);
    }
    setIsOpen(false);
  };

  return (
    <AppShell>
      <section className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-display font-semibold text-ink">Membership Plans</h2>
            <p className="text-sm text-slate-500">Create and manage membership plans.</p>
          </div>
          <button className="btn btn-primary" onClick={openCreate}>Add Plan</button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <input
            className="input"
            placeholder="Search plan name"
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
        </div>

        {error && <p className="mt-3 text-sm text-ember">{error}</p>}
        <div className="mt-4 overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="py-2 font-semibold">Plan</th>
                <th className="py-2 font-semibold">Price</th>
                <th className="py-2 font-semibold">Duration (months)</th>
                <th className="py-2 font-semibold">Status</th>
                <th className="py-2 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="py-3" colSpan={5}>Loading...</td></tr>
              ) : items.length === 0 ? (
                <tr><td className="py-3" colSpan={5}>No plans.</td></tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="border-t">
                    <td className="py-3">{item.name}</td>
                    <td className="py-3">{item.price}</td>
                    <td className="py-3">{item.durationMonths}</td>
                    <td className="py-3">{item.status}</td>
                    <td className="py-3 flex gap-2">
                      <button className="btn btn-ghost" onClick={() => openEdit(item)}>Edit</button>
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
        <Modal title={editing ? "Edit Plan" : "Add Plan"} onClose={() => setIsOpen(false)}>
          <form className="space-y-4" onSubmit={submit}>
            <div>
              <label className="label">Plan Name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label">Price</label>
                <input className="input" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
              </div>
              <div>
                <label className="label">Duration (months)</label>
                <input className="input" type="number" value={form.durationMonths} onChange={(e) => setForm({ ...form, durationMonths: e.target.value })} required />
              </div>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label className="label">Description</label>
              <input className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <button className="btn btn-primary" type="submit">Save</button>
          </form>
        </Modal>
      )}

      {confirm && (
        <ConfirmDialog
          title="Delete plan"
          message="Delete this plan? This cannot be undone."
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
