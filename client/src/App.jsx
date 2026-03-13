import { Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute.jsx";
import { Dashboard } from "./pages/Dashboard.jsx";
import { Members } from "./pages/Members.jsx";
import { Trainers } from "./pages/Trainers.jsx";
import { Employees } from "./pages/Employees.jsx";
import { Salaries } from "./pages/Salaries.jsx";
import { Income } from "./pages/Income.jsx";
import { Expenses } from "./pages/Expenses.jsx";
import { Login } from "./pages/Login.jsx";
import { Register } from "./pages/Register.jsx";
import { Attendance } from "./pages/Attendance.jsx";
import { Subscriptions } from "./pages/Subscriptions.jsx";
import { Invoices } from "./pages/Invoices.jsx";
import { Reports } from "./pages/Reports.jsx";
import { Users } from "./pages/Users.jsx";
import { PublicRoute } from "./components/PublicRoute.jsx";

export const App = () => {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/members"
        element={
          <ProtectedRoute roles={["super_admin", "admin", "manager", "trainer"]}>
            <Members />
          </ProtectedRoute>
        }
      />
      <Route
        path="/attendance"
        element={
          <ProtectedRoute roles={["super_admin", "admin", "manager", "trainer"]}>
            <Attendance />
          </ProtectedRoute>
        }
      />
      <Route
        path="/subscriptions"
        element={
          <ProtectedRoute roles={["super_admin", "admin", "manager"]}>
            <Subscriptions />
          </ProtectedRoute>
        }
      />
      <Route
        path="/trainers"
        element={
          <ProtectedRoute roles={["super_admin", "admin", "manager"]}>
            <Trainers />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employees"
        element={
          <ProtectedRoute roles={["super_admin", "admin", "manager"]}>
            <Employees />
          </ProtectedRoute>
        }
      />
      <Route
        path="/salaries"
        element={
          <ProtectedRoute roles={["super_admin", "admin", "manager"]}>
            <Salaries />
          </ProtectedRoute>
        }
      />
      <Route
        path="/invoices"
        element={
          <ProtectedRoute roles={["super_admin", "admin", "manager"]}>
            <Invoices />
          </ProtectedRoute>
        }
      />
      <Route
        path="/income"
        element={
          <ProtectedRoute roles={["super_admin", "admin", "manager"]}>
            <Income />
          </ProtectedRoute>
        }
      />
      <Route
        path="/expenses"
        element={
          <ProtectedRoute roles={["super_admin", "admin", "manager"]}>
            <Expenses />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute roles={["super_admin", "admin", "manager"]}>
            <Reports />
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedRoute roles={["super_admin", "admin"]}>
            <Users />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
