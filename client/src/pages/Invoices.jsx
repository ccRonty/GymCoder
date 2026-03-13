import { useEffect, useMemo, useState } from "react";
import { AppShell } from "../layouts/AppShell.jsx";
import { Modal } from "../components/Modal.jsx";
import { ConfirmDialog } from "../components/ConfirmDialog.jsx";
import { Pagination } from "../components/Pagination.jsx";
import { useResource } from "../hooks/useResource.js";
import { resourceApi } from "../api/client.js";

const emptyItem = { description: "", quantity: 1, unitPrice: 0 };
const emptyForm = {
  member: "",
  status: "issued",
  issuedOn: "",
  dueOn: "",
  paidOn: "",
  paymentMethod: "",
  notes: "",
  items: [emptyItem]
};

export const Invoices = () => {
  const { items, loading, error, createItem, updateItem, deleteItem, params, setParams, total, setPage } =
    useResource("/invoices");
  const [members, setMembers] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);

  useEffect(() => {
    resourceApi("/members")
      .list({ page: 1, limit: 200 })
      .then((res) => setMembers(res.items || []))
      .catch(() => setMembers([]));
  }, []);

  const totalAmount = useMemo(() => {
    return form.items.reduce(
      (sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
      0
    );
  }, [form.items]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setIsOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      member: item.member?._id || item.member || "",
      status: item.status || "issued",
      issuedOn: item.issuedOn ? item.issuedOn.slice(0, 10) : "",
      dueOn: item.dueOn ? item.dueOn.slice(0, 10) : "",
      paidOn: item.paidOn ? item.paidOn.slice(0, 10) : "",
      paymentMethod: item.paymentMethod || "",
      notes: item.notes || "",
      items: item.items?.length ? item.items : [emptyItem]
    });
    setIsOpen(true);
  };

  const updateItemRow = (index, field, value) => {
    const nextItems = form.items.map((row, i) => (i === index ? { ...row, [field]: value } : row));
    setForm({ ...form, items: nextItems });
  };

  const addRow = () => setForm({ ...form, items: [...form.items, emptyItem] });
  const removeRow = (index) => {
    const next = form.items.filter((_, i) => i !== index);
    setForm({ ...form, items: next.length ? next : [emptyItem] });
  };

  const submit = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      totalAmount,
      items: form.items.map((row) => ({
        description: row.description,
        quantity: Number(row.quantity || 0),
        unitPrice: Number(row.unitPrice || 0)
      }))
    };
    if (!payload.issuedOn) delete payload.issuedOn;
    if (!payload.dueOn) delete payload.dueOn;
    if (!payload.paidOn) delete payload.paidOn;
    if (!payload.paymentMethod) delete payload.paymentMethod;
    if (!payload.notes) delete payload.notes;
    if (editing) {
      await updateItem(editing._id, payload);
    } else {
      await createItem(payload);
    }
    setIsOpen(false);
  };

  const handlePrint = (invoice) => {
    const lines = invoice.items
      .map(
        (item) =>
          `<tr><td>${item.description}</td><td>${item.quantity}</td><td>${item.unitPrice}</td><td>${
            item.quantity * item.unitPrice
          }</td></tr>`
      )
      .join("");

    const html = `
      <html>
        <head>
          <title>Invoice</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; }
            h1 { margin-bottom: 4px; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            th, td { border-bottom: 1px solid #ddd; padding: 8px; text-align: left; }
            .meta { margin-top: 8px; color: #555; }
            .total { text-align: right; font-weight: bold; margin-top: 12px; }
          </style>
        </head>
        <body>
          <h1>GymCodex Invoice</h1>
          <div class="meta">Member: ${invoice.member?.fullName || "Walk-in"}</div>
          <div class="meta">Status: ${invoice.status}</div>
          <div class="meta">Issued: ${invoice.issuedOn ? invoice.issuedOn.slice(0, 10) : "-"}</div>
          <table>
            <thead><tr><th>Description</th><th>Qty</th><th>Unit</th><th>Total</th></tr></thead>
            <tbody>${lines}</tbody>
          </table>
          <div class="total">Total: ${invoice.totalAmount}</div>
        </body>
      </html>
    `;

    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(html);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <AppShell>
      <section className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-display font-semibold text-ink">Invoices</h2>
            <p className="text-sm text-slate-500">Issue invoices and track payment status.</p>
          </div>
          <button className="btn btn-primary" onClick={openCreate}>Create Invoice</button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <select
            className="input"
            value={params.status || ""}
            onChange={(e) => setParams((prev) => ({ ...prev, status: e.target.value, page: 1 }))}
          >
            <option value="">All Status</option>
            <option value="draft">Draft</option>
            <option value="issued">Issued</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
          </select>
          <select
            className="input"
            value={params.member || ""}
            onChange={(e) => setParams((prev) => ({ ...prev, member: e.target.value, page: 1 }))}
          >
            <option value="">All Members</option>
            {members.map((member) => (
              <option key={member._id} value={member._id}>
                {member.fullName}
              </option>
            ))}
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
                <th className="py-2 font-semibold">Member</th>
                <th className="py-2 font-semibold">Status</th>
                <th className="py-2 font-semibold">Total</th>
                <th className="py-2 font-semibold">Issued</th>
                <th className="py-2 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="py-3" colSpan={5}>Loading...</td></tr>
              ) : items.length === 0 ? (
                <tr><td className="py-3" colSpan={5}>No invoices.</td></tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="border-t">
                    <td className="py-3">{item.member?.fullName || "-"}</td>
                    <td className="py-3">{item.status}</td>
                    <td className="py-3">{item.totalAmount}</td>
                    <td className="py-3">{item.issuedOn ? item.issuedOn.slice(0, 10) : "-"}</td>
                    <td className="py-3 flex gap-2">
                      <button className="btn btn-ghost" onClick={() => openEdit(item)}>Edit</button>
                      <button className="btn btn-ghost" onClick={() => handlePrint(item)}>Print</button>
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
        <Modal title={editing ? "Edit Invoice" : "Create Invoice"} onClose={() => setIsOpen(false)}>
          <form className="space-y-4" onSubmit={submit}>
            <div>
              <label className="label">Member</label>
              <select className="input" value={form.member} onChange={(e) => setForm({ ...form, member: e.target.value })}>
                <option value="">Select member</option>
                {members.map((member) => (
                  <option key={member._id} value={member._id}>
                    {member.fullName}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="draft">Draft</option>
                  <option value="issued">Issued</option>
                  <option value="paid">Paid</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
              <div>
                <label className="label">Payment Method</label>
                <input className="input" value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })} />
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="label">Issued On</label>
                <input className="input" type="date" value={form.issuedOn} onChange={(e) => setForm({ ...form, issuedOn: e.target.value })} />
              </div>
              <div>
                <label className="label">Due On</label>
                <input className="input" type="date" value={form.dueOn} onChange={(e) => setForm({ ...form, dueOn: e.target.value })} />
              </div>
              <div>
                <label className="label">Paid On</label>
                <input className="input" type="date" value={form.paidOn} onChange={(e) => setForm({ ...form, paidOn: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="label">Line Items</label>
              <div className="space-y-2">
                {form.items.map((row, index) => (
                  <div key={index} className="grid gap-2 md:grid-cols-[1fr_90px_110px_80px]">
                    <input
                      className="input"
                      placeholder="Description"
                      value={row.description}
                      onChange={(e) => updateItemRow(index, "description", e.target.value)}
                      required
                    />
                    <input
                      className="input"
                      type="number"
                      min="1"
                      value={row.quantity}
                      onChange={(e) => updateItemRow(index, "quantity", e.target.value)}
                      required
                    />
                    <input
                      className="input"
                      type="number"
                      min="0"
                      value={row.unitPrice}
                      onChange={(e) => updateItemRow(index, "unitPrice", e.target.value)}
                      required
                    />
                    <button className="btn btn-ghost" type="button" onClick={() => removeRow(index)}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>
              <button className="btn btn-ghost mt-2" type="button" onClick={addRow}>
                Add Item
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-600">Total: {totalAmount}</span>
              <button className="btn btn-primary" type="submit">Save</button>
            </div>
          </form>
        </Modal>
      )}

      {confirm && (
        <ConfirmDialog
          title="Delete invoice"
          message="Delete this invoice? This cannot be undone."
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
