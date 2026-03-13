import { useState } from "react";
import { AppShell } from "../layouts/AppShell.jsx";
import { Modal } from "../components/Modal.jsx";
import { ConfirmDialog } from "../components/ConfirmDialog.jsx";
import { Pagination } from "../components/Pagination.jsx";
import { useResource } from "../hooks/useResource.js";

const emptyForm = {
  category: "",
  amount: "",
  paidOn: "",
  vendor: "",
  notes: ""
};

export const Expenses = () => {
  const { items, loading, error, createItem, updateItem, deleteItem, params, setParams, total, setPage } =
    useResource("/expenses");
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
      category: item.category || "",
      amount: item.amount ?? "",
      paidOn: item.paidOn ? item.paidOn.slice(0, 10) : "",
      vendor: item.vendor || "",
      notes: item.notes || ""
    });
    setIsOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      amount: Number(form.amount)
    };
    if (!payload.paidOn) delete payload.paidOn;
    if (!payload.vendor) delete payload.vendor;
    if (!payload.notes) delete payload.notes;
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
            <h2 className="text-xl font-display font-semibold text-ink">Expenses</h2>
            <p className="text-sm text-slate-500">Rentals, utilities, and operating costs.</p>
          </div>
          <button className="btn btn-primary" onClick={openCreate}>Add Expense</button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <input
            className="input"
            placeholder="Search category, vendor"
            value={params.q || ""}
            onChange={(e) => setParams((prev) => ({ ...prev, q: e.target.value, page: 1 }))}
          />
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
                <th className="py-2 font-semibold">Category</th>
                <th className="py-2 font-semibold">Amount</th>
                <th className="py-2 font-semibold">Paid On</th>
                <th className="py-2 font-semibold">Vendor</th>
                <th className="py-2 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="py-3" colSpan={5}>Loading...</td></tr>
              ) : items.length === 0 ? (
                <tr><td className="py-3" colSpan={5}>No expense records.</td></tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="border-t">
                    <td className="py-3">{item.category}</td>
                    <td className="py-3">{item.amount}</td>
                    <td className="py-3">{item.paidOn ? item.paidOn.slice(0, 10) : "-"}</td>
                    <td className="py-3">{item.vendor || "-"}</td>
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
        <Modal title={editing ? "Edit Expense" : "Add Expense"} onClose={() => setIsOpen(false)}>
          <form className="space-y-4" onSubmit={submit}>
            <div>
              <label className="label">Category</label>
              <input className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label">Amount</label>
                <input className="input" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
              </div>
              <div>
                <label className="label">Paid On</label>
                <input className="input" type="date" value={form.paidOn} onChange={(e) => setForm({ ...form, paidOn: e.target.value })} />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label">Vendor</label>
                <input className="input" value={form.vendor} onChange={(e) => setForm({ ...form, vendor: e.target.value })} />
              </div>
              <div>
                <label className="label">Notes</label>
                <input className="input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>
            <button className="btn btn-primary" type="submit">Save</button>
          </form>
        </Modal>
      )}

      {confirm && (
        <ConfirmDialog
          title="Delete expense"
          message="Delete this expense record? This cannot be undone."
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
