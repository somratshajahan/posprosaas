"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { subscriptionsApi } from "@/lib/api";

const TIER_LEVEL = { free: 0, standard: 1, premium: 2 };

export default function PlanAccessGuard({ minimumTier, children }) {
  const params = useParams();
  const [tier, setTier] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    subscriptionsApi.entitlements()
      .then(({ entitlements }) => {
        if (active) setTier(entitlements?.tier || "free");
      })
      .catch((requestError) => {
        if (active) setError(`Could not verify plan access: ${requestError.message}`);
      });

    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return <p role="alert" className="m-6 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</p>;
  }
  if (!tier) {
    return <p role="status" className="m-6 text-sm text-slate-600">Checking your plan access...</p>;
  }
  if ((TIER_LEVEL[tier] ?? 0) < (TIER_LEVEL[minimumTier] ?? Infinity)) {
    const subscriptionHref = params?.slug
      ? `/${params.slug}/admin/subscriptions`
      : "/admin/subscriptions";
    return (
      <section className="m-6 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
        <h1 className="font-semibold">This feature is not included in your current plan.</h1>
        <p className="mt-1">
          {minimumTier === "premium"
            ? "Advanced reports and profit-and-loss tools require Premium."
            : "Detailed reports and spreadsheet exports require Basic or Premium."}
        </p>
        <Link
          href={subscriptionHref}
          className="mt-3 inline-block font-semibold text-blue-700 underline"
        >
          View plan options
        </Link>
      </section>
    );
  }

  return <div data-plan-tier={tier}>{children}</div>;
}
