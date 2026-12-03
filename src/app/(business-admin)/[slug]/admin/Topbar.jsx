"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiMenu,
  FiBell,
  FiChevronDown,
  FiUser,
  FiSettings,
  FiLogOut,
  FiExternalLink,
  FiCheck,
} from "react-icons/fi";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import {
  CountryFlag,
  useLocalePreferences,
  useTopbarTranslations,
} from "@/lib/locale-context";

const SAMPLE_NOTIFICATIONS = [
  {
    id: 1,
    title: "Low stock alert",
    desc: "Napa 500mg stock is running low in branch.",
    time: "5m ago",
    unread: true,
  },
  {
    id: 2,
    title: "New sale completed",
    desc: "Invoice #INV-1042 has been paid.",
    time: "22m ago",
    unread: true,
  },
  {
    id: 3,
    title: "Expiry reminder",
    desc: "3 medicine batches expiring within 30 days.",
    time: "1h ago",
    unread: false,
  },
];

export default function Topbar({
  slug,
  subscriptionStatus,
  collapsed = false,
  onOpenMobileMenu,
  onToggleCollapse,
  unreadCount,
}) {
  const { user, logout } = useAuth();
  const { language, languages, setLanguage } = useLocalePreferences();
  const t = useTopbarTranslations();

  const [notifOpen, setNotifOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState([]);
  const [expiryModalOpen, setExpiryModalOpen] = useState(false);

  const notifRef = useRef(null);
  const langRef = useRef(null);
  const profileRef = useRef(null);

  const baseHref = slug ? `/${slug}/admin` : "/admin";
  const warningDays = subscriptionStatus?.warningDays;
  const expiryNotificationId = subscriptionStatus?.expiresAt
    ? `subscription-${user?.storeId || user?.id}-${subscriptionStatus.expiresAt}-${warningDays}`
    : "";

  const notifications = useMemo(() => {
    let items = SAMPLE_NOTIFICATIONS;
    if ([7, 3, 1].includes(warningDays) && expiryNotificationId) {
      items = [
        {
          id: expiryNotificationId,
          title: "Subscription expiring soon",
          desc: t(`Your plan expires in ${warningDays} day${warningDays === 1 ? "" : "s"}. Renew to keep access.`),
          time: "Action required",
          unread: true,
          subscription: true,
        },
        ...SAMPLE_NOTIFICATIONS.filter((item) => item.id !== expiryNotificationId),
      ];
    }
    return items.map((item) => ({
      ...item,
      unread: item.unread && !readNotificationIds.includes(item.id),
    }));
  }, [warningDays, expiryNotificationId, readNotificationIds, t]);

  useEffect(() => {
    if (![7, 3, 1].includes(warningDays) || !expiryNotificationId) return;
    const key = `subscription-warning:${expiryNotificationId}:${warningDays}`;
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "shown");
      Promise.resolve().then(() => setExpiryModalOpen(true));
    }
  }, [warningDays, expiryNotificationId]);

  const effectiveUnreadCount = unreadCount ?? notifications.filter((item) => item.unread).length;

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (langRef.current && !langRef.current.contains(event.target)) {
        setLangOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const markAllRead = () => {
    setReadNotificationIds((current) => [
      ...new Set([...current, ...notifications.map((item) => item.id)]),
    ]);
  };

  const handleHamburgerClick = () => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      onOpenMobileMenu?.();
    } else if (onToggleCollapse) {
      onToggleCollapse();
    } else {
      onOpenMobileMenu?.();
    }
  };

  const displayName = user?.name || "Admin";
  const initialLetter = displayName.charAt(0).toUpperCase() || "A";

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-20 h-16 px-4 sm:px-6 flex items-center justify-between bg-white text-slate-700 border-b border-slate-200/80 shadow-2xs transition-all duration-200 ${
        collapsed ? "lg:left-20" : "lg:left-64"
      }`}
    >
      {/* Left: Hamburger Menu Button */}
      <div className="flex items-center gap-3 min-w-0">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={handleHamburgerClick}
          aria-label={t("Toggle navigation menu")}
          style={{
           
            color: "var(--primary)",
          }}
          className="w-10 h-10 rounded-xl flex items-center justify-center hover:opacity-85 transition-opacity cursor-pointer shrink-0"
        >
          <FiMenu className="text-xl" />
        </motion.button>

      
      </div>

      {/* Right: Notification Bell + Flag Selector + Divider + User Profile Dropdown */}
      <div className="flex items-center gap-3 sm:gap-4 shrink-0">
        {/* Notification Bell with Red Badge */}
        <div ref={notifRef} className="relative">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setLangOpen(false);
              setProfileOpen(false);
            }}
            aria-label={t("Notifications")}
            style={{ color: "var(--primary)" }}
            className="relative w-10 h-10 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <FiBell className="text-xl" />
            {effectiveUnreadCount > 0 && (
              <span className="-top-0.5 -right-0.5 absolute min-w-5 h-5 px-1 rounded-full bg-red-500 text-white text-[11px] font-bold flex items-center justify-center leading-none shadow-xs">
                {effectiveUnreadCount > 99 ? "99+" : effectiveUnreadCount}
              </span>
            )}
          </motion.button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl bg-white text-slate-800 shadow-xl border border-slate-200/80 overflow-hidden z-40"
              >
                <div
                  style={{ backgroundColor: "var(--light)" }}
                  className="px-4 py-3 flex items-center justify-between border-b border-slate-100"
                >
                  <div className="flex items-center gap-2">
                    <span
                      style={{ color: "var(--primary)" }}
                      className="text-sm font-bold"
                    >
                      {t("Notifications")}
                    </span>
                    <span className="rounded-full bg-red-500 text-white text-[10px] font-bold px-2 py-0.5">
                      {effectiveUnreadCount}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={markAllRead}
                    style={{ color: "var(--primary)" }}
                    className="inline-flex items-center gap-1 text-xs font-semibold hover:underline cursor-pointer"
                  >
                    <FiCheck className="text-xs" />
                    <span>{t("Mark read")}</span>
                  </button>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      style={
                        item.unread
                          ? { backgroundColor: "var(--light)" }
                          : undefined
                      }
                      className={`px-4 py-3 text-left transition-colors ${
                        item.unread ? "bg-opacity-40" : "bg-white"
                      } hover:bg-slate-50`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-800">
                          {t(item.title)}
                        </p>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {t(item.time)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{t(item.desc)}</p>
                      {item.subscription && (
                        <Link
                          href={`${baseHref}/subscriptions`}
                          onClick={() => setNotifOpen(false)}
                          className="mt-1 inline-block text-xs font-semibold text-blue-700 hover:underline"
                        >
                          {t("Renew subscription")}
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Language / Flag Selector */}
        <div ref={langRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setLangOpen((prev) => !prev);
              setNotifOpen(false);
              setProfileOpen(false);
            }}
            aria-label={t("Select language")}
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-slate-100 transition-colors cursor-pointer text-lg leading-none"
          >
            <span className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-base border border-slate-200/70">
              <CountryFlag countryCode={language.flag} />
            </span>
          </button>

          <AnimatePresence>
            {langOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="absolute right-0 mt-2 w-40 rounded-xl bg-white text-slate-800 shadow-lg border border-slate-200/80 py-1.5 z-40"
              >
                {languages.map((lang) => {
                  const active = language.locale === lang.locale;
                  return (
                    <button
                      key={lang.locale}
                      type="button"
                      onClick={async () => {
                        try {
                          await setLanguage(lang.locale);
                          setLangOpen(false);
                        } catch (error) {
                          toast.error(error.message || "Could not update language.");
                        }
                      }}
                      style={
                        active
                          ? {
                              backgroundColor: "var(--light)",
                              color: "var(--primary)",
                            }
                          : undefined
                      }
                      className="w-full px-3.5 py-2 text-left text-xs font-semibold flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <CountryFlag countryCode={lang.flag} />
                        <span>{lang.name}</span>
                      </span>
                      {active && <FiCheck className="text-xs" />}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Vertical Divider */}
        <div className="h-6 w-px bg-slate-200" />

        {/* Profile Avatar + Name + Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
              setLangOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {user?.avatar ? (
              <Image
                src={user.avatar}
                alt={displayName}
                width={36}
                height={36}
                style={{ borderColor: "var(--secondary)" }}
                className="w-9 h-9 rounded-full object-cover border-2 shrink-0"
              />
            ) : (
              <div
                style={{
                  background:
                    "linear-gradient(135deg, var(--primary), var(--secondary))",
                }}
                className="w-9 h-9 rounded-full text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-2xs"
              >
                {initialLetter}
              </div>
            )}

            <span className="hidden sm:inline text-sm font-semibold text-slate-700 max-w-30 truncate">
              {displayName}
            </span>

            <FiChevronDown
              className={`text-sm text-slate-500 transition-transform duration-200 ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.98 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="absolute right-0 mt-2 w-56 rounded-2xl bg-white text-slate-800 shadow-xl border border-slate-200/80 py-2 z-40"
              >
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-800 truncate">
                    {displayName}
                  </p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {user?.email ||
                      (slug ? `${slug}@store.local` : "admin@smartpos.app")}
                  </p>
                </div>

                <div className="py-1">
                  <Link
                    href={`${baseHref}/settings`}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                  >
                    <FiUser className="text-sm" />
                    <span>{t("Profile & Account")}</span>
                  </Link>

                  <Link
                    href={`${baseHref}/settings`}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                  >
                    <FiSettings className="text-sm" />
                    <span>{t("Store Settings")}</span>
                  </Link>

                  {slug && (
                    <Link
                      href={`/${slug}`}
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center justify-between px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <FiExternalLink className="text-sm" />
                        <span>{t("View Storefront")}</span>
                      </span>
                    </Link>
                  )}
                </div>

                <div className="pt-1 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={async () => {
                      setProfileOpen(false);
                      await logout?.();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <FiLogOut className="text-sm" />
                    <span>{t("Logout")}</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <AnimatePresence>
        {expiryModalOpen && warningDays && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.button
              type="button"
              aria-label={t("Close subscription reminder")}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setExpiryModalOpen(false)}
              className="fixed inset-0 bg-slate-900/50"
            />
            <motion.div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="subscription-expiry-title"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            >
              <h2 id="subscription-expiry-title" className="text-lg font-bold text-slate-900">
                {t(`Subscription expires in ${warningDays} day${warningDays === 1 ? "" : "s"}`)}
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                {t("Renew now to avoid losing access to your business workspace.")}
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setExpiryModalOpen(false)}
                  className="btn btn-sm border border-slate-300 bg-white"
                >
                  {t("Remind me later")}
                </button>
                <Link
                  href={`${baseHref}/subscriptions`}
                  onClick={() => setExpiryModalOpen(false)}
                  style={{ backgroundColor: "var(--primary)" }}
                  className="btn btn-sm border-0 text-white"
                >
                  {t("Renew plan")}
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}