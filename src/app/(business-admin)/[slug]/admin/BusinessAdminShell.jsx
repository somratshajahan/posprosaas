"use client";

import React, {
  useState,
  useEffect,
  useSyncExternalStore,
  Suspense,
} from "react";
import { usePathname, useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import Footer from "./Footer";
import { BusinessAdminGuard } from "@/components/auth/AuthGuards";
import BusinessAdvertisingPopup from "@/components/shared/BusinessAdvertisingPopup";
import { useAuth } from "@/lib/auth-context";
import { usePlatformSettings } from "@/lib/platform-settings-context";
import { subscriptionsApi } from "@/lib/api";

const emptySubscribe = () => () => {};

function useIsHydrated() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function AdminLayoutInner({ children }) {
  const pathname = usePathname();
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug;
  const isHydrated = useIsHydrated();
  const { user } = useAuth();
  const { settings } = usePlatformSettings();
  const [subscriptionStatus, setSubscriptionStatus] = useState(null);
  const [subscriptionStatusError, setSubscriptionStatusError] = useState("");

  const ownSlug = user?.slug;
  const slugMismatch =
    user && user.role !== "super_admin" && ownSlug && slug && slug !== ownSlug;

  useEffect(() => {
    if (isHydrated && slugMismatch && ownSlug) {
      router.replace(`/${ownSlug}/admin`);
    }
  }, [isHydrated, slugMismatch, ownSlug, router]);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (isHydrated && !slug) {
      router.replace("/login");
    }
  }, [slug, isHydrated, router]);

  useEffect(() => {
    let active = true;
    if (!isHydrated || !user) return undefined;
    if (["super_admin", "admin"].includes(user.role)) return undefined;
    const refreshStatus = () => {
      subscriptionsApi.status()
        .then((status) => {
          if (active) {
            setSubscriptionStatus(status);
            setSubscriptionStatusError("");
          }
        })
        .catch((error) => {
          if (active) setSubscriptionStatusError(error.message || "Could not verify subscription access.");
        });
    };
    refreshStatus();
    const refreshTimer = window.setInterval(refreshStatus, 60 * 60 * 1000);
    return () => {
      active = false;
      window.clearInterval(refreshTimer);
    };
  }, [isHydrated, user]);

  const isExpired = subscriptionStatus?.expired === true;
  const isSubscriptionPage = pathname?.endsWith("/admin/subscriptions");
  const subscriptionStatusPending =
    isHydrated &&
    user &&
    !["super_admin", "admin"].includes(user.role) &&
    !subscriptionStatus &&
    !subscriptionStatusError;

  useEffect(() => {
    if (isHydrated && isExpired && !isSubscriptionPage && slug) {
      router.replace(`/${slug}/admin/subscriptions`);
    }
  }, [isHydrated, isExpired, isSubscriptionPage, slug, router]);

  if (
    !isHydrated ||
    !slug ||
    slugMismatch ||
    subscriptionStatusPending ||
    (isExpired && !isSubscriptionPage)
  ) {
    return (
      <div className="min-h-screen bg-slate-50/70 flex items-center justify-center">
        <div className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  if (subscriptionStatusError) {
    return (
      <div role="alert" className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <p className="max-w-lg rounded-xl border border-rose-200 bg-white p-5 text-sm text-rose-700">
          {subscriptionStatusError}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-800 flex flex-col">
      <Sidebar
        settings={settings}
        slug={slug}
        pathname={pathname}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />
      <BusinessAdvertisingPopup />

      <div
        className={`flex-1 flex flex-col min-w-0 pt-16 transition-all duration-200 ${
          collapsed ? "lg:pl-20" : "lg:pl-64"
        }`}
      >
        <Topbar
          slug={slug}
          subscriptionStatus={subscriptionStatus}
          collapsed={collapsed}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
        />

        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="flex-1 p-4 sm:p-6 lg:p-8"
        >
          <div className="mx-auto max-w-7xl">{children}</div>
        </motion.main>

        <Footer settings={settings} />
      </div>
    </div>
  );
}

export default function BusinessAdminShell({ children }) {
  return (
    <BusinessAdminGuard>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </BusinessAdminGuard>
  );
}
