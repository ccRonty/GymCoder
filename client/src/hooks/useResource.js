import { useCallback, useEffect, useMemo, useState } from "react";
import { resourceApi } from "../api/client.js";
import { useToast } from "../context/ToastContext.jsx";

const labelMap = {
  "/members": "Member",
  "/trainers": "Trainer",
  "/employees": "Employee",
  "/salaries": "Salary",
  "/income": "Income",
  "/expenses": "Expense",
  "/attendance": "Attendance",
  "/subscriptions": "Subscription",
  "/invoices": "Invoice",
  "/plans": "Plan",
  "/users": "User"
};

export const useResource = (base, initialParams = {}) => {
  const api = resourceApi(base);
  const { addToast } = useToast();
  const label = useMemo(() => labelMap[base] || "Item", [base]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [params, setParams] = useState({ page: 1, limit: 10, ...initialParams });
  const [total, setTotal] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.list(params);
      setItems(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(err.message || "Failed to load");
      addToast(err.message || "Failed to load", "error");
    } finally {
      setLoading(false);
    }
  }, [base, params, addToast]);

  useEffect(() => {
    load();
  }, [load]);

  const createItem = async (payload) => {
    try {
      const created = await api.create(payload);
      setItems((prev) => [created, ...prev]);
      setTotal((prev) => prev + 1);
      addToast(`${label} created`);
      return created;
    } catch (err) {
      addToast(err.message || `Failed to create ${label.toLowerCase()}`, "error");
      throw err;
    }
  };

  const updateItem = async (id, payload) => {
    try {
      const updated = await api.update(id, payload);
      setItems((prev) => prev.map((item) => (item._id === id ? updated : item)));
      addToast(`${label} updated`);
      return updated;
    } catch (err) {
      addToast(err.message || `Failed to update ${label.toLowerCase()}`, "error");
      throw err;
    }
  };

  const deleteItem = async (id) => {
    try {
      await api.remove(id);
      setItems((prev) => prev.filter((item) => item._id !== id));
      setTotal((prev) => Math.max(prev - 1, 0));
      addToast(`${label} deleted`);
    } catch (err) {
      addToast(err.message || `Failed to delete ${label.toLowerCase()}`, "error");
      throw err;
    }
  };

  const setPage = (page) => setParams((prev) => ({ ...prev, page }));

  return {
    items,
    loading,
    error,
    load,
    createItem,
    updateItem,
    deleteItem,
    params,
    setParams,
    total,
    setPage
  };
};
