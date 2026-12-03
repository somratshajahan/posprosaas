"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { formatMoney, formatNumber, getCurrencySymbol } from "@/lib/locale-context";
import {
  FiUsers,
  FiTruck,
  FiPackage,
  FiAlertTriangle,
  FiChevronRight,
  FiTrendingUp,
} from "react-icons/fi";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { reportsApi } from "@/lib/api";

const KPI_CARDS = [
  {
    id: "customers",
    title: "Total Customer",
    value: "0",
    change: "0%",
    today: "+0 Today",
    icon: FiUsers,
    tone: "primary",
  },
  {
    id: "suppliers",
    title: "Total Supplier",
    value: "0",
    change: "0%",
    today: "+0 Today",
    icon: FiTruck,
    tone: "secondary",
  },
  {
    id: "stock",
    title: "Stock Medicine",
    value: "0",
    change: "0%",
    today: "+0 Today",
    icon: FiPackage,
    tone: "primary",
  },
  {
    id: "expired",
    title: "Expired Medicine",
    value: "0",
    change: "0%",
    today: "+0 Today",
    icon: FiAlertTriangle,
    tone: "danger",
  },
];

const PROFIT_LOSS_DATA = [
  { month: "Jan", profit: 0, loss: 0 },
  { month: "Feb", profit: 0, loss: 0 },
  { month: "Mar", profit: 0, loss: 0 },
  { month: "Apr", profit: 0, loss: 0 },
  { month: "May", profit: 0, loss: 0 },
  { month: "Jun", profit: 0, loss: 0 },
  { month: "Jul", profit: 0, loss: 0 },
  { month: "Aug", profit: 0, loss: 0 },
  { month: "Sep", profit: 0, loss: 0 },
  { month: "Oct", profit: 0, loss: 0 },
  { month: "Nov", profit: 0, loss: 0 },
  { month: "Dec", profit: 0, loss: 0 },
];

const SALES_PURCHASE_DATA = [
  { month: "Jan", sales: 0, purchase: 0 },
  { month: "Feb", sales: 0, purchase: 0 },
  { month: "Mar", sales: 0, purchase: 0 },
  { month: "Apr", sales: 0, purchase: 0 },
  { month: "May", sales: 0, purchase: 0 },
  { month: "Jun", sales: 0, purchase: 0 },
  { month: "Jul", sales: 0, purchase: 0 },
  { month: "Aug", sales: 0, purchase: 0 },
  { month: "Sep", sales: 0, purchase: 0 },
  { month: "Oct", sales: 0, purchase: 0 },
  { month: "Nov", sales: 0, purchase: 0 },
  { month: "Dec", sales: 0, purchase: 0 },
];

const OVERALL_REPORT_DATA = [
  { name: "Sales", value: 0, color: "#0f766e" },
  { name: "Purchase", value: 0, color: "#14b8a6" },
  { name: "Income", value: 0, color: "#f59e0b" },
  { name: "Expense", value: 0, color: "#ef4444" },
];

const LOW_STOCK_ITEMS = [];
const TOP_PRODUCTS = [];

const TOP_CUSTOMERS = [];

const EXPIRED_PRODUCTS = [];

const cardMotion = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.25, ease: "easeOut" },
};

export default function AdminDashboardPage() {
  const params = useParams();
  const slug = params?.slug;
  const baseHref = slug ? `/${slug}/admin` : "/admin";
  const currentYear = new Date().getFullYear();

  const [profitYear, setProfitYear] = useState(String(currentYear));
  const [salesYear, setSalesYear] = useState(String(currentYear));
  const [overallYear, setOverallYear] = useState(String(currentYear));
  const [dashboard, setDashboard] = useState(null);
  const [dashboardError, setDashboardError] = useState("");

  useEffect(() => {
    let active = true;
    reportsApi.dashboard({ profitYear, salesYear, overallYear })
      .then((result) => {
        if (active) {
          setDashboard(result);
          setDashboardError("");
        }
      })
      .catch((error) => {
        if (active) setDashboardError(`Could not load dashboard data: ${error.message}`);
      });

    return () => {
      active = false;
    };
  }, [profitYear, salesYear, overallYear]);

  const formatCurrency = (value) => formatMoney(Number(value || 0), {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
  const formatCompactCurrency = (value) => {
    const amount = Number(value || 0);
    return amount >= 1000
      ? `${formatMoney(amount / 1000, { maximumFractionDigits: 2 })}K`
      : formatCurrency(amount);
  };
  const kpis = dashboard?.kpis || {};
  const profitTotals = dashboard?.profitLoss?.totals || { profit: 0, loss: 0 };
  const salesTotals = dashboard?.salesPurchase?.totals || { sales: 0, purchase: 0 };
  const profitLossData = (dashboard?.profitLoss?.months || PROFIT_LOSS_DATA).map((month) => ({
    ...month,
    profit: Number(month.profit || 0) / 1000,
    loss: Number(month.loss || 0) / 1000,
  }));
  const salesPurchaseData = (dashboard?.salesPurchase?.months || SALES_PURCHASE_DATA).map((month) => ({
    ...month,
    sales: Number(month.sales || 0) / 1000,
    purchase: Number(month.purchase || 0) / 1000,
  }));
  const overall = dashboard?.overallReport || {};
  const overallReportData = OVERALL_REPORT_DATA.map((row) => {
    const value = Number(overall[row.name.toLowerCase()] || 0);
    return { ...row, value, display: formatCurrency(value) };
  });
  const lowStockItems = (dashboard?.lowStockItems || LOW_STOCK_ITEMS).map((item) => ({
    ...item,
    id: String(item._id || item.id),
  }));
  const topProducts = (dashboard?.topProducts || TOP_PRODUCTS).map((product) => ({
    ...product,
    id: String(product._id || product.id),
    batch: product.batch ? `Batch: ${product.batch}` : `Sold: ${product.quantity || 0}`,
    price: formatCurrency(product.total || 0),
  }));
  const topCustomers = (dashboard?.topCustomers || TOP_CUSTOMERS).map((customer) => ({
    ...customer,
    id: String(customer._id || customer.id),
    total: formatCurrency(customer.total || 0),
  }));
  const expiredProducts = (dashboard?.expiredProducts || EXPIRED_PRODUCTS).map((product) => ({
    ...product,
    id: String(product._id || product.id),
    batch: product.batch ? `Batch: ${product.batch}` : "",
    date: product.expiryDate
      ? new Date(product.expiryDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
      : "",
  }));
  const yearOptions = [currentYear, currentYear - 1, currentYear - 2];

  return (
    <div className="space-y-5">
      {dashboardError && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700">
          {dashboardError}
        </div>
      )}
      {/* Main Grid: Left (8 cols) + Right (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Column */}
        <div className="xl:col-span-8 space-y-5">
          {/* 4 KPI Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {KPI_CARDS.map((card, index) => {
              const Icon = card.icon;
              const badgeStyle =
                card.tone === "danger"
                  ? { backgroundColor: "#fee2e2", color: "#dc2626" }
                  : card.tone === "secondary"
                  ? { backgroundColor: "var(--light)", color: "var(--secondary)" }
                  : { backgroundColor: "var(--light)", color: "var(--primary)" };

              return (
                <motion.div
                  key={card.id}
                  {...cardMotion}
                  transition={{ duration: 0.22, delay: index * 0.04 }}
                  whileHover={{ y: -2 }}
                  className="card bg-base-100 border border-base-300/70 shadow-2xs rounded-2xl"
                >
                  <div className="card-body p-4 gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-base-content/70 truncate">
                        {card.title}
                      </span>
                      <span
                        style={badgeStyle}
                        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                      >
                        <Icon className="text-sm" />
                      </span>
                    </div>

                    <p
                      style={{ color: "var(--primary)" }}
                      className="text-2xl font-bold leading-tight"
                    >
                      {card.id === "customers" ? formatNumber(kpis.totalCustomers || 0)
                        : card.id === "suppliers" ? formatNumber(kpis.totalSuppliers || 0)
                          : card.id === "stock" ? formatNumber(kpis.productsInStock || 0)
                            : formatNumber(kpis.expiredProducts || 0)}
                    </p>

                    <div className="flex items-center gap-1.5 text-[11px] text-base-content/60">
                      <span className="inline-flex items-center gap-0.5 text-emerald-600 font-semibold">
                        <FiTrendingUp className="text-xs" />
                        {card.id === "customers" ? `+${Number(kpis.newCustomersToday || 0)}`
                          : card.id === "suppliers" ? "+0"
                            : card.id === "stock" ? formatNumber(kpis.totalStock || 0)
                              : `${Number(kpis.expiredProducts || 0)}`}
                      </span>
                      <span>•</span>
                      <span>{card.id === "stock" ? "Units in stock" : card.id === "expired" ? "Expired items" : "Today"}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Profit / Loss Bar Chart */}
          <motion.div
            {...cardMotion}
            transition={{ duration: 0.28, delay: 0.12 }}
            className="card bg-base-100 border border-base-300/70 shadow-2xs rounded-2xl"
          >
            <div className="card-body p-4 sm:p-5 gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3
                  style={{ color: "var(--primary)" }}
                  className="text-sm sm:text-base font-bold"
                >
                  Profit / Loss
                </h3>

                <select
                  aria-label="Profit Loss Year"
                  value={profitYear}
                  onChange={(e) => setProfitYear(e.target.value)}
                  className="select select-bordered select-xs sm:select-sm rounded-lg bg-base-100 font-medium"
                >
                  {yearOptions.map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    style={{ backgroundColor: "var(--primary)" }}
                    className="w-2.5 h-2.5 rounded-full"
                  />
                  <span className="text-base-content/75">Profit:</span>
                  <span style={{ color: "var(--primary)" }}>{formatCompactCurrency(profitTotals.profit)}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    style={{ backgroundColor: "var(--secondary)" }}
                    className="w-2.5 h-2.5 rounded-full"
                  />
                  <span className="text-base-content/75">Loss:</span>
                  <span className="text-amber-600">{formatCompactCurrency(profitTotals.loss)}</span>
                </span>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={profitLossData}
                    margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#e5e7eb"
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 11, fill: "#6b7280" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "#6b7280" }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(val) =>
                        val === 0
                          ? formatMoney(0, { minimumFractionDigits: 0, maximumFractionDigits: 0 })
                          : `${formatMoney(val, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}K`
                      }
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(20, 184, 166, 0.06)" }}
                      contentStyle={{
                        borderRadius: "12px",
                        borderColor: "#e5e7eb",
                        fontSize: "12px",
                      }}
                    />
                    <Bar
                      dataKey="profit"
                      name={`Profit (${getCurrencySymbol()}K)`}
                      fill="#0f766e"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={18}
                    />
                    <Bar
                      dataKey="loss"
                      name={`Loss (${getCurrencySymbol()}K)`}
                      fill="#f59e0b"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={18}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>

          {/* Sales & Purchase Area Chart */}
          <motion.div
            {...cardMotion}
            transition={{ duration: 0.3, delay: 0.16 }}
            className="card bg-base-100 border border-base-300/70 shadow-2xs rounded-2xl"
          >
            <div className="card-body p-4 sm:p-5 gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3
                  style={{ color: "var(--primary)" }}
                  className="text-sm sm:text-base font-bold"
                >
                  Sales &amp; purchase
                </h3>

                <select
                  aria-label="Sales Purchase Year"
                  value={salesYear}
                  onChange={(e) => setSalesYear(e.target.value)}
                  className="select select-bordered select-xs sm:select-sm rounded-lg bg-base-100 font-medium"
                >
                  {yearOptions.map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    style={{ backgroundColor: "var(--secondary)" }}
                    className="w-2.5 h-2.5 rounded-full"
                  />
                  <span className="text-base-content/75">Purchase:</span>
                  <span style={{ color: "var(--secondary)" }}>{formatCompactCurrency(salesTotals.purchase)}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="text-base-content/75">Sales:</span>
                  <span className="text-amber-600">{formatCompactCurrency(salesTotals.sales)}</span>
                </span>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={salesPurchaseData}
                    margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="purchaseFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#e5e7eb"
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 11, fill: "#6b7280" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "#6b7280" }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(val) =>
                        val === 0
                          ? formatMoney(0, { minimumFractionDigits: 0, maximumFractionDigits: 0 })
                          : `${formatMoney(val, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}K`
                      }
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        borderColor: "#e5e7eb",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="sales"
                      name={`Sales (${getCurrencySymbol()}K)`}
                      stroke="#f59e0b"
                      strokeWidth={2}
                      fill="url(#salesFill)"
                    />
                    <Area
                      type="monotone"
                      dataKey="purchase"
                      name={`Purchase (${getCurrencySymbol()}K)`}
                      stroke="#14b8a6"
                      strokeWidth={2}
                      fill="url(#purchaseFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Column */}
        <div className="xl:col-span-4 space-y-5">
          {/* Overall Report Donut Card */}
          <motion.div
            {...cardMotion}
            transition={{ duration: 0.26, delay: 0.08 }}
            className="card bg-base-100 border border-base-300/70 shadow-2xs rounded-2xl"
          >
            <div className="card-body p-4 sm:p-5 gap-3">
              <div className="flex items-center justify-between gap-2">
                <h3
                  style={{ color: "var(--primary)" }}
                  className="text-sm sm:text-base font-bold"
                >
                  Overall Report
                </h3>
                <select
                  aria-label="Overall Report Year"
                  value={overallYear}
                  onChange={(e) => setOverallYear(e.target.value)}
                  className="select select-bordered select-xs sm:select-sm rounded-lg bg-base-100 font-medium"
                >
                  {yearOptions.map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              </div>

              <div className="relative h-48 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={overallReportData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={72}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {overallReportData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        borderColor: "#e5e7eb",
                        fontSize: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span
                    style={{ color: "var(--primary)" }}
                    className="text-lg font-extrabold leading-tight"
                  >
                    {formatCompactCurrency(overall.todayProfit)}
                  </span>
                  <span className="text-[11px] text-base-content/60">
                    Today&apos;s Profit
                  </span>
                </div>
              </div>

              <div className="divide-y divide-base-200 text-xs">
                {overallReportData.map((row) => (
                  <div
                    key={row.name}
                    className="py-2 flex items-center justify-between"
                  >
                    <span className="inline-flex items-center gap-2 font-medium text-base-content/80">
                      <span
                        style={{ backgroundColor: row.color }}
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                      />
                      <span>{row.name}</span>
                    </span>
                    <span className="font-bold text-base-content">
                      {row.display}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Low Stock Table Card */}
          <motion.div
            {...cardMotion}
            transition={{ duration: 0.28, delay: 0.14 }}
            className="card bg-base-100 border border-base-300/70 shadow-2xs rounded-2xl"
          >
            <div className="card-body p-4 sm:p-5 gap-3">
              <div className="flex items-center justify-between gap-2">
                <h3
                  style={{ color: "var(--primary)" }}
                  className="text-sm sm:text-base font-bold"
                >
                  Low Stock
                </h3>
                <Link
                  href={`${baseHref}/stock/low`}
                  style={{
                    backgroundColor: "var(--light)",
                    color: "var(--primary)",
                  }}
                  className="btn btn-xs rounded-lg border-0 font-semibold gap-0.5"
                >
                  <span>View All</span>
                  <FiChevronRight className="text-xs" />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="table table-sm w-full">
                  <thead>
                    <tr className="bg-base-200/70 text-base-content/75 text-xs">
                      <th>SL.</th>
                      <th>Name</th>
                      <th className="text-right">Alert Quantity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-base-200 text-xs">
                    {lowStockItems.length === 0 ? (
                      <tr><td colSpan={3} className="py-5 text-center text-base-content/55">No low stock products</td></tr>
                    ) : lowStockItems.map((item, idx) => (
                      <tr key={item.id} className="hover:bg-base-200/40">
                        <td className="font-medium text-base-content/70">
                          {idx + 1}
                        </td>
                        <td>
                          <p className="font-semibold text-base-content">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-base-content/55">
                            {item.batch
                              ? `Batch: ${item.batch} · Stock: ${item.stock}`
                              : item.sku
                                ? `SKU: ${item.sku} · Stock: ${item.stock}`
                                : `Stock: ${item.stock}`}
                          </p>
                        </td>
                        <td className="text-right font-bold text-red-500">
                          {item.alertQty ?? 0}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom 3 Cards: Top 5 Product | Top 5 Customer | Expired Product */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Top 5 Product */}
        <motion.div
          {...cardMotion}
          transition={{ duration: 0.26, delay: 0.18 }}
          className="card bg-base-100 border border-base-300/70 shadow-2xs rounded-2xl"
        >
          <div className="card-body p-4 sm:p-5 gap-3">
            <div className="flex items-center justify-between gap-2">
              <h3
                style={{ color: "var(--primary)" }}
                className="text-sm sm:text-base font-bold"
              >
                Top 5 Product
              </h3>
              <Link
                href={`${baseHref}/products`}
                style={{
                  backgroundColor: "var(--light)",
                  color: "var(--primary)",
                }}
                className="btn btn-xs rounded-lg border-0 font-semibold gap-0.5"
              >
                <span>View All</span>
                <FiChevronRight className="text-xs" />
              </Link>
            </div>

            <div className="divide-y divide-base-200">
              {topProducts.length === 0 ? (
                <p className="py-6 text-center text-xs text-base-content/55">No sales data yet</p>
              ) : topProducts.map((product) => (
                <div
                  key={product.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      style={{
                        backgroundColor: "var(--light)",
                        color: "var(--primary)",
                      }}
                      className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0"
                    >
                      {product.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-base-content truncate">
                        {product.name}
                      </p>
                      <p className="text-[11px] text-base-content/55 truncate">
                        {product.batch}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-base-content shrink-0">
                    {product.price}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Top 5 Customer */}
        <motion.div
          {...cardMotion}
          transition={{ duration: 0.28, delay: 0.22 }}
          className="card bg-base-100 border border-base-300/70 shadow-2xs rounded-2xl"
        >
          <div className="card-body p-4 sm:p-5 gap-3">
            <div className="flex items-center justify-between gap-2">
              <h3
                style={{ color: "var(--primary)" }}
                className="text-sm sm:text-base font-bold"
              >
                Top 5 Customer
              </h3>
              <Link
                href={`${baseHref}/customers`}
                style={{
                  backgroundColor: "var(--light)",
                  color: "var(--primary)",
                }}
                className="btn btn-xs rounded-lg border-0 font-semibold gap-0.5"
              >
                <span>View All</span>
                <FiChevronRight className="text-xs" />
              </Link>
            </div>

            {topCustomers.length === 0 ? (
              <div className="flex-1 min-h-48 flex flex-col items-center justify-center text-center py-6">
                <div
                  style={{
                    backgroundColor: "var(--light)",
                    color: "var(--primary)",
                  }}
                  className="w-11 h-11 rounded-full flex items-center justify-center mb-2"
                >
                  <FiUsers className="text-lg" />
                </div>
                <p className="text-xs font-semibold text-base-content/75">
                  No customer sales data yet
                </p>
                <p className="text-[11px] text-base-content/55 mt-0.5">
                  Completed customer invoices will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-base-200">
                {topCustomers.map((cust) => (
                  <div
                    key={cust.id}
                    className="py-2.5 flex items-center justify-between"
                  >
                    <span className="text-sm font-semibold">{cust.name}</span>
                    <span className="text-sm font-bold">{cust.total}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Expired Product */}
        <motion.div
          {...cardMotion}
          transition={{ duration: 0.3, delay: 0.26 }}
          className="card bg-base-100 border border-base-300/70 shadow-2xs rounded-2xl"
        >
          <div className="card-body p-4 sm:p-5 gap-3">
            <div className="flex items-center justify-between gap-2">
              <h3
                style={{ color: "var(--primary)" }}
                className="text-sm sm:text-base font-bold"
              >
                Expired Product
              </h3>
              <Link
                href={`${baseHref}/products/expired`}
                style={{
                  backgroundColor: "var(--light)",
                  color: "var(--primary)",
                }}
                className="btn btn-xs rounded-lg border-0 font-semibold gap-0.5"
              >
                <span>View All</span>
                <FiChevronRight className="text-xs" />
              </Link>
            </div>

            <div className="divide-y divide-base-200">
              {expiredProducts.length === 0 ? (
                <p className="py-6 text-center text-xs text-base-content/55">No expired products</p>
              ) : expiredProducts.map((item) => (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center font-bold text-xs shrink-0">
                      {item.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-base-content truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-base-content/55 truncate">
                        {item.batch}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-red-500 shrink-0">
                    {item.date}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}