import { useEffect, useMemo, useState } from "react";
import { AppShell } from "../layouts/AppShell.jsx";
import { Modal } from "../components/Modal.jsx";
import { ConfirmDialog } from "../components/ConfirmDialog.jsx";
import { Pagination } from "../components/Pagination.jsx";
import { useResource } from "../hooks/useResource.js";
import { resourceApi } from "../api/client.js";

const emptyForm = {
  member: "",
  date: "",
  status: "present",
  checkInTime: "",
  checkOutTime: "",
  notes: ""
};

export const Attendance = () => {
  const { items, loading, error, createItem, updateItem, deleteItem, params, setParams, total, setPage } =
    useResource("/attendance");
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

  const rows = useMemo(() => items, [items]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setIsOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      member: item.member?._id || item.member || "",
      date: item.date ? item.date.slice(0, 10) : "",
      status: item.status || "present",
      checkInTime: item.checkInTime ? item.checkInTime.slice(0, 16) : "",
      checkOutTime: item.checkOutTime ? item.checkOutTime.slice(0, 16) : "",
      notes: item.notes || ""
    });
    setIsOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      date: form.date ? new Date(form.date).toISOString() : undefined,
      checkInTime: form.checkInTime ? new Date(form.checkInTime).toISOString() : undefined,
      checkOutTime: form.checkOutTime ? new Date(form.checkOutTime).toISOString() : undefined
    };
    if (!payload.checkInTime) delete payload.checkInTime;
    if (!payload.checkOutTime) delete payload.checkOutTime;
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
            <h2 className="text-xl font-display font-semibold text-ink">Attendance</h2>
            <p className="text-sm text-slate-500">Daily attendance tracking for members.</p>
          </div>
          <button className="btn btn-primary" onClick={openCreate}>Mark Attendance</button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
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
          <select
            className="input"
            value={params.status || ""}
            onChange={(e) => setParams((prev) => ({ ...prev, status: e.target.value, page: 1 }))}
          >
            <option value="">All Status</option>
            <option value="present">Present</option>
            <option value="absent">Absent</option>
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
                <th className="py-2 font-semibold">Date</th>
                <th className="py-2 font-semibold">Status</th>
                <th className="py-2 font-semibold">Check In</th>
                <th className="py-2 font-semibold">Check Out</th>
                <th className="py-2 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="py-3" colSpan={6}>Loading...</td></tr>
              ) : rows.length === 0 ? (
                <tr><td className="py-3" colSpan={6}>No attendance records.</td></tr>
              ) : (
                rows.map((item) => (
                  <tr key={item._id} className="border-t">
                    <td className="py-3">{item.member?.fullName || "-"}</td>
                    <td className="py-3">{item.date ? item.date.slice(0, 10) : "-"}</td>
                    <td className="py-3">{item.status}</td>
                    <td className="py-3">{item.checkInTime ? item.checkInTime.slice(11, 16) : "-"}</td>
                    <td className="py-3">{item.checkOutTime ? item.checkOutTime.slice(11, 16) : "-"}</td>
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
        <Modal title={editing ? "Edit Attendance" : "Mark Attendance"} onClose={() => setIsOpen(false)}>
          <form className="space-y-4" onSubmit={submit}>
            <div>
              <label className="label">Member</label>
              <select className="input" value={form.member} onChange={(e) => setForm({ ...form, member: e.target.value })} required>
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
                <label className="label">Date</label>
                <input className="input" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
              </div>
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                </select>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label">Check In</label>
                <input className="input" type="datetime-local" value={form.checkInTime} onChange={(e) => setForm({ ...form, checkInTime: e.target.value })} />
              </div>
              <div>
                <label className="label">Check Out</label>
                <input className="input" type="datetime-local" value={form.checkOutTime} onChange={(e) => setForm({ ...form, checkOutTime: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="label">Notes</label>
              <input className="input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
            <button className="btn btn-primary" type="submit">Save</button>
          </form>
        </Modal>
      )}

      {confirm && (
        <ConfirmDialog
          title="Delete attendance"
          message="Delete this attendance record? This cannot be undone."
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
