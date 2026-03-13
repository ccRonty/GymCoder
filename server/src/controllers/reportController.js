import { Member } from "../models/Member.js";
import { Income } from "../models/Income.js";
import { Expense } from "../models/Expense.js";
import { Subscription } from "../models/Subscription.js";

const buildSummary = async () => {
  const [memberCount, activeMembers, incomeAgg, expenseAgg, activeSubs] = await Promise.all([
    Member.countDocuments(),
    Member.countDocuments({ status: "active" }),
    Income.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]),
    Expense.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]),
    Subscription.countDocuments({ status: "active" })
  ]);

  const incomeTotal = incomeAgg[0]?.total || 0;
  const expenseTotal = expenseAgg[0]?.total || 0;

  return {
    memberCount,
    activeMembers,
    activeSubscriptions: activeSubs,
    incomeTotal,
    expenseTotal,
    net: incomeTotal - expenseTotal
  };
};

export const summaryReport = async (req, res) => {
  const data = await buildSummary();
  return res.json(data);
};

export const summaryReportCsv = async (req, res) => {
  const data = await buildSummary();
  const rows = [
    ["Metric", "Value"],
    ["Members", data.memberCount],
    ["Active Members", data.activeMembers],
    ["Active Subscriptions", data.activeSubscriptions],
    ["Income Total", data.incomeTotal],
    ["Expense Total", data.expenseTotal],
    ["Net", data.net]
  ];

  const csv = rows.map((row) => row.map((cell) => `"${String(cell)}"`).join(",")).join("\n");
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=report-summary.csv");
  return res.send(csv);
};
