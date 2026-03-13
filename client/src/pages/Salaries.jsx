import { useEffect, useMemo, useState } from "react";
import { AppShell } from "../layouts/AppShell.jsx";
import { Modal } from "../components/Modal.jsx";
import { ConfirmDialog } from "../components/ConfirmDialog.jsx";
import { Pagination } from "../components/Pagination.jsx";
import { useResource } from "../hooks/useResource.js";
import { resourceApi } from "../api/client.js";

const emptyForm = {
  personType: "Trainer",
  person: "",
  amount: "",
  month: "",
  status: "pending",
  paidOn: ""
};

export const Salaries = () => {
  const { items, loading, error, createItem, updateItem, deleteItem, params, setParams, total, setPage } =
    useResource("/salaries");
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [trainers, setTrainers] = useState([]);
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    const loadPeople = async () => {
      try {
        const [tData, eData] = await Promise.all([
          resourceApi("/trainers").list({ page: 1, limit: 100 }),
          resourceApi("/employees").list({ page: 1, limit: 100 })
        ]);
        setTrainers(tData.items || []);
        setEmployees(eData.items || []);
      } catch {
        setTrainers([]);
        setEmployees([]);
      }
    };
    loadPeople();
  }, []);

  const options = useMemo(() => {
    if (form.personType === "Trainer") return trainers;
    return employees;
  }, [form.personType, trainers, employees]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setIsOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      personType: item.personType || "Trainer",
      person: item.person?._id || item.person || "",
      amount: item.amount ?? "",
      month: item.month || "",
      status: item.status || "pending",
      paidOn: item.paidOn ? item.paidOn.slice(0, 10) : ""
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
            <h2 className="text-xl font-display font-semibold text-ink">Salaries</h2>
            <p className="text-sm text-slate-500">Record payouts to trainers and employees.</p>
          </div>
          <button className="btn btn-primary" onClick={openCreate}>Pay Salary</button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <input
            className="input"
            placeholder="Search month..."
            value={params.q || ""}
            onChange={(e) => setParams((prev) => ({ ...prev, q: e.target.value, page: 1 }))}
          />
          <select
            className="input"
            value={params.status || ""}
            onChange={(e) => setParams((prev) => ({ ...prev, status: e.target.value, page: 1 }))}
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
          </select>
          <select
            className="input"
            value={params.personType || ""}
            onChange={(e) => setParams((prev) => ({ ...prev, personType: e.target.value, page: 1 }))}
          >
            <option value="">All Types</option>
            <option value="Trainer">Trainer</option>
            <option value="Employee">Employee</option>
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
                <th className="py-2 font-semibold">Person</th>
                <th className="py-2 font-semibold">Type</th>
                <th className="py-2 font-semibold">Month</th>
                <th className="py-2 font-semibold">Amount</th>
                <th className="py-2 font-semibold">Status</th>
                <th className="py-2 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="py-3" colSpan={6}>Loading...</td></tr>
              ) : items.length === 0 ? (
                <tr><td className="py-3" colSpan={6}>No salary records.</td></tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id} className="border-t">
                    <td className="py-3">{item.person?.fullName || "-"}</td>
                    <td className="py-3">{item.personType}</td>
                    <td className="py-3">{item.month}</td>
                    <td className="py-3">{item.amount}</td>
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
        <Modal title={editing ? "Edit Salary" : "Pay Salary"} onClose={() => setIsOpen(false)}>
          <form className="space-y-4" onSubmit={submit}>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label">Person Type</label>
                <select className="input" value={form.personType} onChange={(e) => setForm({ ...form, personType: e.target.value, person: "" })}>
                  <option value="Trainer">Trainer</option>
                  <option value="Employee">Employee</option>
                </select>
              </div>
              <div>
                <label className="label">Person</label>
                <select className="input" value={form.person} onChange={(e) => setForm({ ...form, person: e.target.value })} required>
                  <option value="">Select</option>
                  {options.map((person) => (
                    <option key={person._id} value={person._id}>
                      {person.fullName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="label">Month</label>
                <input className="input" value={form.month} onChange={(e) => setForm({ ...form, month: e.target.value })} placeholder="March 2026" required />
              </div>
              <div>
                <label className="label">Amount</label>
                <input className="input" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
              </div>
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
            </div>
            <div>
              <label className="label">Paid On</label>
              <input className="input" type="date" value={form.paidOn} onChange={(e) => setForm({ ...form, paidOn: e.target.value })} />
            </div>
            <button className="btn btn-primary" type="submit">Save</button>
          </form>
        </Modal>
      )}

      {confirm && (
        <ConfirmDialog
          title="Delete salary record"
          message="Delete this salary record? This cannot be undone."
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
