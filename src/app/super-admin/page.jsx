"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import {
  FiShoppingBag,
  FiAlertCircle,
  FiAward,
  FiClipboard,
  FiTrendingUp,
  FiArrowRight,
  FiRefreshCw,
  FiSearch,
} from "react-icons/fi";

const FALLBACK_DATA = {
  2026: {
    kpis: {
      totalShops: 72,
      expiredBusinesses: 53,
      planSubscribes: 73,
      totalCategories: 8,
      totalPlans: 3,
    },
    subscriptionSummary: { free: 71, premium: 2 },
    radarData: [
      { metric: "Free Plan", value: 71, fullMark: 80 },
      { metric: "Active Users", value: 64, fullMark: 80 },
      { metric: "Renewals", value: 28, fullMark: 80 },
      { metric: "Premium", value: 12, fullMark: 80 },
      { metric: "Trials", value: 19, fullMark: 80 },
    ],
    totalSubscriptionAmount: "$110.00",
    monthlyFinance: [
      { month: "Jan", amount: 0 },
      { month: "Feb", amount: 0 },
      { month: "Mar", amount: 0 },
      { month: "Apr", amount: 0 },
      { month: "May", amount: 0 },
      { month: "Jun", amount: 0 },
      { month: "Jul", amount: 0 },
      { month: "Aug", amount: 0 },
      { month: "Sep", amount: 0 },
      { month: "Oct", amount: 60 },
      { month: "Nov", amount: 50 },
      { month: "Dec", amount: 0 },
    ],
    recentUsers: [
      {
        id: "1",
        sl: 1,
        dateTime: "28 Nov, 2026",
        name: "qswqvlhfmw",
        category: "Pharmacy Store",
        phone: "5769",
        plan: "Free",
      },
      {
        id: "2",
        sl: 2,
        dateTime: "28 Nov, 2026",
        name: "lxquovhnuj",
        category: "Pharmacy Store",
        phone: "2628",
        plan: "Free",
      },
      {
        id: "3",
        sl: 3,
        dateTime: "27 Nov, 2026",
        name: "fumyzdljgn",
        category: "Pharmacy Store",
        phone: "1764",
        plan: "Free",
      },
      {
        id: "4",
        sl: 4,
        dateTime: "27 Nov, 2026",
        name: "toyyxptymv",
        category: "Pharmacy Store",
        phone: "9230",
        plan: "Free",
      },
      {
        id: "5",
        sl: 5,
        dateTime: "27 Nov, 2026",
        name: "vedjtkuyxz",
        category: "Pharmacy Store",
        phone: "325",
        plan: "Free",
      },
    ],
  },
  2025: {
    kpis: {
      totalShops: 48,
      expiredBusinesses: 19,
      planSubscribes: 57,
      totalCategories: 6,
      totalPlans: 3,
    },
    subscriptionSummary: { free: 45, premium: 12 },
    radarData: [
      { metric: "Free Plan", value: 45, fullMark: 80 },
      { metric: "Active Users", value: 42, fullMark: 80 },
      { metric: "Renewals", value: 24, fullMark: 80 },
      { metric: "Premium", value: 22, fullMark: 80 },
      { metric: "Trials", value: 15, fullMark: 80 },
    ],
    totalSubscriptionAmount: "$240.00",
    monthlyFinance: [
      { month: "Jan", amount: 15 },
      { month: "Feb", amount: 20 },
      { month: "Mar", amount: 10 },
      { month: "Apr", amount: 25 },
      { month: "May", amount: 30 },
      { month: "Jun", amount: 18 },
      { month: "Jul", amount: 22 },
      { month: "Aug", amount: 28 },
      { month: "Sep", amount: 35 },
      { month: "Oct", amount: 32 },
      { month: "Nov", amount: 15 },
      { month: "Dec", amount: 18 },
    ],
    recentUsers: [
      {
        id: "101",
        sl: 1,
        dateTime: "19 Dec, 2025",
        name: "mahmud_pharma",
        category: "Pharmacy Store",
        phone: "8841",
        plan: "Premium",
      },
      {
        id: "102",
        sl: 2,
        dateTime: "14 Dec, 2025",
        name: "careplus_bd",
        category: "Pharmacy Store",
        phone: "4410",
        plan: "Free",
      },
    ],
  },
};

function FinanceTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const val = payload[0].value ?? 0;

  return (
    <div
      style={{ borderColor: "var(--light)" }}
      className="bg-white border rounded-xl px-3 py-2 shadow-lg text-xs"
    >
      <p className="font-bold text-slate-800 mb-0.5">{label}</p>
      <p style={{ color: "var(--primary)" }} className="font-extrabold">
        Subscription: ${Number(val).toFixed(2)}
      </p>
    </div>
  );
}

function SubscriptionRadarTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;

  return (
    <div
      style={{ borderColor: "var(--light)" }}
      className="bg-white border rounded-xl px-3 py-2 shadow-lg text-xs"
    >
      <p className="font-bold text-slate-800">{item.metric}</p>
      <p style={{ color: "var(--secondary)" }} className="font-extrabold mt-0.5">
        Count: {item.value}
      </p>
    </div>
  );
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: "easeOut" },
  },
};

export default function DashboardOverviewPage() {
  const [subYear, setSubYear] = useState("2026");
  const [finYear, setFinYear] = useState("2026");
  const [liveSync, setLiveSync] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("Just now");
  const [searchQuery, setSearchQuery] = useState("");
  const [planFilter, setPlanFilter] = useState("All");
  const [dashboardData, setDashboardData] = useState(FALLBACK_DATA);

  const fetchRealTimeDashboard = useCallback(
    async (showSpinner = false) => {
      if (showSpinner) {
        setIsRefreshing(true);
      }

      try {
        const res = await fetch(
          `/api/dashboard/overview?subYear=${subYear}&finYear=${finYear}`,
          { cache: "no-store" }
        );

        const nextTime = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });

        if (res.ok) {
          const apiJson = await res.json();
          if (apiJson?.data) {
            setDashboardData((prev) => ({
              ...prev,
              [finYear]: {
                ...prev[finYear],
                ...apiJson.data,
              },
            }));
          }
        }

        setLastUpdated(nextTime);
      } catch {
        setLastUpdated(
          new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        );
      } finally {
        if (showSpinner) {
          setTimeout(() => setIsRefreshing(false), 300);
        }
      }
    },
    [subYear, finYear]
  );

  useEffect(() => {
    let active = true;

    const loadInitial = async () => {
      await Promise.resolve();
      if (active) {
        await fetchRealTimeDashboard(false);
      }
    };

    loadInitial();

    return () => {
      active = false;
    };
  }, [fetchRealTimeDashboard]);

  useEffect(() => {
    if (!liveSync) return;

    const interval = setInterval(() => {
      void fetchRealTimeDashboard(false);
    }, 30000); // Sync real-time data every 30 seconds

    return () => clearInterval(interval);
  }, [liveSync, fetchRealTimeDashboard]);

  const subDataset = dashboardData[subYear] || FALLBACK_DATA["2026"];
  const finDataset = dashboardData[finYear] || FALLBACK_DATA["2026"];

  const kpiCards = [
    {
      id: "shops",
      count: finDataset.kpis.totalShops,
      label: "Total Shop",
      badge: "+Live",
      icon: <FiShoppingBag className="text-lg" />,
      color: "var(--primary)",
      tint: "var(--light)",
    },
    {
      id: "expired",
      count: finDataset.kpis.expiredBusinesses,
      label: "Expired Businesses",
      badge: "Alert",
      icon: <FiAlertCircle className="text-lg" />,
      color: "var(--secondary)",
      tint: "#EEF2FF",
    },
    {
      id: "subscribes",
      count: finDataset.kpis.planSubscribes,
      label: "Plan Subscribes",
      badge: "Active",
      icon: <FiAward className="text-lg" />,
      color: "var(--primary)",
      tint: "var(--light)",
    },
    {
      id: "categories",
      count: finDataset.kpis.totalCategories,
      label: "Total Categories",
      badge: "Stores",
      icon: <FiClipboard className="text-lg" />,
      color: "var(--secondary)",
      tint: "#EEF2FF",
    },
    {
      id: "plans",
      count: finDataset.kpis.totalPlans,
      label: "Total Plans",
      badge: "Tiers",
      icon: <FiTrendingUp className="text-lg" />,
      color: "var(--primary)",
      tint: "var(--light)",
    },
  ];

  const filteredUsers = (finDataset.recentUsers || []).filter((u) => {
    const matchesPlan = planFilter === "All" || u.plan === planFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.category.toLowerCase().includes(q) ||
      String(u.phone).toLowerCase().includes(q);
    return matchesPlan && matchesSearch;
  });

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* 1. 5 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        {kpiCards.map((card) => (
          <motion.div
            key={card.id}
            variants={itemVariants}
            whileHover={{ y: -4 }}
            style={{
              borderColor: "var(--light)",
              borderLeftWidth: "4px",
              borderLeftColor: card.color,
            }}
            className="bg-white rounded-2xl border p-4 shadow-xs hover:shadow-md transition-all flex items-center justify-between"
          >
            <div>
              <div className="flex items-center gap-2">
                <p className="text-2xl font-extrabold text-slate-900 leading-none">
                  {card.count}
                </p>
                <span
                  style={{
                    backgroundColor: card.tint,
                    color: card.color,
                  }}
                  className="badge badge-xs border-0 font-semibold px-2 py-2 text-[10px]"
                >
                  {card.badge}
                </span>
              </div>
              <p className="text-xs font-medium text-slate-500 mt-2">
                {card.label}
              </p>
            </div>

            <div
              style={{
                backgroundColor: card.tint,
                color: card.color,
              }}
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
            >
              {card.icon}
            </div>
          </motion.div>
        ))}
      </div>

      {/* 2. Recharts Section: Subscription Plan (RadarChart) & Finance Overview (BarChart) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Subscription Plan Radar Chart */}
        <motion.div
          variants={itemVariants}
          style={{ borderColor: "var(--light)" }}
          className="lg:col-span-4 bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Subscription Plan
              </h2>
              <p className="text-[11px] text-slate-400">
                Plan distribution overview
              </p>
            </div>

            <select
              value={subYear}
              onChange={(e) => setSubYear(e.target.value)}
              style={{ borderColor: "var(--light)" }}
              className="select select-bordered select-xs sm:select-sm rounded-xl bg-white text-slate-700 font-semibold focus:outline-none focus:border-primary"
            >
              <option value="2026">2026</option>
              <option value="2025">2025</option>
            </select>
          </div>

          <div className="w-full h-56">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart
                cx="50%"
                cy="50%"
                outerRadius="72%"
                data={subDataset.radarData}
              >
                <PolarGrid stroke="#E2E8F0" />
                <PolarAngleAxis
                  dataKey="metric"
                  tick={{ fill: "#64748B", fontSize: 11, fontWeight: 500 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 80]}
                  tick={{ fill: "#94A3B8", fontSize: 10 }}
                />
                <Tooltip content={<SubscriptionRadarTooltip />} />
                <Radar
                  name="Subscriptions"
                  dataKey="value"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  fill="var(--light)"
                  fillOpacity={0.75}
                  isAnimationActive={true}
                  animationDuration={600}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Bottom Summary Pills */}
          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-100 text-xs">
            <div
              style={{ backgroundColor: "var(--light)" }}
              className="rounded-xl px-3 py-2 flex items-center justify-between"
            >
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <span
                  style={{ backgroundColor: "var(--primary)" }}
                  className="w-2 h-2 rounded-full"
                />
                Free
              </span>
              <strong style={{ color: "var(--primary)" }} className="font-extrabold">
                {subDataset.subscriptionSummary.free}
              </strong>
            </div>

            <div className="rounded-xl px-3 py-2 bg-indigo-50 flex items-center justify-between">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <span
                  style={{ backgroundColor: "var(--secondary)" }}
                  className="w-2 h-2 rounded-full"
                />
                Premium
              </span>
              <strong style={{ color: "var(--secondary)" }} className="font-extrabold">
                {subDataset.subscriptionSummary.premium}
              </strong>
            </div>
          </div>
        </motion.div>

        {/* Finance Overview Bar Chart */}
        <motion.div
          variants={itemVariants}
          style={{ borderColor: "var(--light)" }}
          className="lg:col-span-8 bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Finance Overview
              </h2>
              <p className="text-[11px] text-slate-400">
                Monthly subscription revenue ({finYear})
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div
                style={{
                  backgroundColor: "var(--light)",
                  color: "var(--primary)",
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <span
                  style={{ backgroundColor: "var(--primary)" }}
                  className="w-2 h-2 rounded-full"
                />
                <span>Total: {finDataset.totalSubscriptionAmount}</span>
              </div>

              <select
                value={finYear}
                onChange={(e) => setFinYear(e.target.value)}
                style={{ borderColor: "var(--light)" }}
                className="select select-bordered select-xs sm:select-sm rounded-xl bg-white text-slate-700 font-semibold focus:outline-none focus:border-primary"
              >
                <option value="2026">2026</option>
                <option value="2025">2025</option>
              </select>
            </div>
          </div>

          <div className="w-full h-60 mt-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={finDataset.monthlyFinance}
                margin={{ top: 12, right: 12, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="brandBarGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#4F46E5" stopOpacity={0.85} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748B", fontSize: 11, fontWeight: 500 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v}`}
                  tick={{ fill: "#94A3B8", fontSize: 11 }}
                />
                <Tooltip
                  content={<FinanceTooltip />}
                  cursor={{ fill: "var(--light)", opacity: 0.35 }}
                />
                <Bar
                  dataKey="amount"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={18}
                  isAnimationActive={true}
                  animationDuration={650}
                >
                  {finDataset.monthlyFinance.map((entry, idx) => (
                    <Cell
                      key={`cell-${idx}`}
                      fill={
                        entry.amount > 0
                          ? "url(#brandBarGradient)"
                          : "#DBEAFE"
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* 3. New Register User Table with Search & Plan Filter */}
      <motion.div
        variants={itemVariants}
        style={{ borderColor: "var(--light)" }}
        className="bg-white rounded-2xl border p-5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-base font-bold text-slate-900">
            New Register user
          </h2>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative">
              <FiSearch className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search user or phone..."
                style={{ borderColor: "var(--light)" }}
                className="input input-bordered input-xs sm:input-sm pl-8 rounded-xl text-xs bg-white focus:outline-none focus:border-primary"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="table w-full text-center">
            <thead>
              <tr
                style={{ backgroundColor: "var(--light)" }}
                className="text-slate-800 text-xs font-bold"
              >
                <th className="rounded-l-xl py-3">SL.</th>
                <th className="py-3">Date &amp; Time</th>
                <th className="py-3">Name</th>
                <th className="py-3">Category</th>
                <th className="py-3">Phone</th>
                <th className="rounded-r-xl py-3">Subscription Plan</th>
              </tr>
            </thead>

            <tbody className="text-xs sm:text-sm text-slate-700 divide-y divide-slate-100">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user, index) => (
                  <tr
                    key={user.id || user.sl}
                    className="hover:bg-[var(--light)]/40 transition-colors"
                  >
                    <td className="font-semibold text-slate-500">
                      {index + 1}
                    </td>
                    <td className="text-slate-600 whitespace-nowrap">
                      {user.dateTime}
                    </td>
                    <td className="font-semibold text-slate-800">
                      {user.name}
                    </td>
                    <td className="text-slate-600">{user.category}</td>
                    <td className="text-slate-600">{user.phone}</td>
                    <td>
                      <span
                        style={
                          user.plan === "Premium"
                            ? {
                                backgroundColor: "#EEF2FF",
                                color: "var(--secondary)",
                              }
                            : {
                                backgroundColor: "var(--light)",
                                color: "var(--primary)",
                              }
                        }
                        className="badge border-0 font-semibold px-4 py-2.5 rounded-lg text-xs"
                      >
                        {user.plan}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-8 text-xs text-slate-400">
                    No matching registered users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>
  );
}