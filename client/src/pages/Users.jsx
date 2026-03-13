import { useState } from "react";
import { AppShell } from "../layouts/AppShell.jsx";
import { Modal } from "../components/Modal.jsx";
import { ConfirmDialog } from "../components/ConfirmDialog.jsx";
import { Pagination } from "../components/Pagination.jsx";
import { useResource } from "../hooks/useResource.js";

const emptyForm = {
  name: "",
  email: "",
  password: "",
  role: "manager",
  phone: "",
  status: "active"
};

export const Users = () => {
  const { items, loading, error, createItem, updateItem, deleteItem, params, setParams, total, setPage } =
    useResource("/users");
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
      email: item.email || "",
      password: "",
      role: item.role || "manager",
      phone: item.phone || "",
      status: item.status || "active"
    });
    setIsOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    const payload = { ...form };
    if (!payload.password) delete payload.password;
    if (editing) {
      await updateItem(editing._id || editing.id, payload);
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
            <h2 className="text-xl font-display font-semibold text-ink">Users</h2>
            <p className="text-sm text-slate-500">Create and manage admin, manager, trainer, and member users.</p>
          </div>
          <button className="btn btn-primary" onClick={openCreate}>Add User</button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <input
            className="input"
            placeholder="Search name or email"
            value={params.q || ""}
            onChange={(e) => setParams((prev) => ({ ...prev, q: e.target.value, page: 1 }))}
          />
          <select
            className="input"
            value={params.role || ""}
            onChange={(e) => setParams((prev) => ({ ...prev, role: e.target.value, page: 1 }))}
          >
            <option value="">All Roles</option>
            <option value="super_admin">Super Admin</option>
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
            <option value="trainer">Trainer</option>
            <option value="member">Member</option>
          </select>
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
                <th className="py-2 font-semibold">Name</th>
                <th className="py-2 font-semibold">Email</th>
                <th className="py-2 font-semibold">Role</th>
                <th className="py-2 font-semibold">Status</th>
                <th className="py-2 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="py-3" colSpan={5}>Loading...</td></tr>
              ) : items.length === 0 ? (
                <tr><td className="py-3" colSpan={5}>No users found.</td></tr>
              ) : (
                items.map((item) => (
                  <tr key={item._id || item.id} className="border-t">
                    <td className="py-3">{item.name}</td>
                    <td className="py-3">{item.email}</td>
                    <td className="py-3">{item.role}</td>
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
        <Modal title={editing ? "Edit User" : "Add User"} onClose={() => setIsOpen(false)}>
          <form className="space-y-4" onSubmit={submit}>
            <div>
              <label className="label">Name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label className="label">Password {editing ? "(leave blank to keep)" : ""}</label>
              <input className="input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="label">Role</label>
                <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="super_admin">Super Admin</option>
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                  <option value="trainer">Trainer</option>
                  <option value="member">Member</option>
                </select>
              </div>
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <button className="btn btn-primary" type="submit">Save</button>
          </form>
        </Modal>
      )}

      {confirm && (
        <ConfirmDialog
          title="Delete user"
          message="Delete this user? This cannot be undone."
          onCancel={() => setConfirm(null)}
          onConfirm={async () => {
            await deleteItem(confirm._id || confirm.id);
            setConfirm(null);
          }}
        />
      )}
    </AppShell>
  );
};
