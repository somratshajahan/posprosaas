"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export function SuperAdminGuard({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace("/login");
      } else if (user.role !== "super_admin") {
        // Redirect to business dashboard using slug
        const slug = user.slug || user.id;
        router.replace(`/${slug}/admin`);
      }
    }
  }, [user, loading, router]);

  if (loading || !user || user.role !== "super_admin") {
    return (
      <div className="min-h-screen bg-base-200/50 flex items-center justify-center">
        <div className="loading loading-spinner loading-lg text-[var(--primary)]" />
      </div>
    );
  }

  return <>{children}</>;
}

export function BusinessAdminGuard({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace("/login");
      } else if (user.role === "super_admin") {
        router.replace("/super-admin");
      } else if (!user.slug && !user.storeId) {
        router.replace("/login");
      }
    }
  }, [user, loading, router]);

  if (loading || !user || user.role === "super_admin" || (!user.slug && !user.storeId)) {
    return (
      <div className="min-h-screen bg-base-200/50 flex items-center justify-center">
        <div className="loading loading-spinner loading-lg text-[var(--primary)]" />
      </div>
    );
  }

  return <>{children}</>;
}

export function PublicOnlyGuard({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (user.role === "super_admin") {
        router.replace("/super-admin");
      } else if (user.slug || user.storeId) {
        // Redirect to business dashboard using slug
        const slug = user.slug || user.id;
        router.replace(`/${slug}/admin`);
      }
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-base-200/50 flex items-center justify-center">
        <div className="loading loading-spinner loading-lg text-[var(--primary)]" />
      </div>
    );
  }

  if (user) {
    return null;
  }

  return <>{children}</>;
}