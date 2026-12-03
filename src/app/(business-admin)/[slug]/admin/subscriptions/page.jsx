"use client";

import { formatMoney } from "@/lib/locale-context";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiCheck, FiX, FiShoppingBag, FiDownload } from "react-icons/fi";
import { backupsApi, settingsApi, subscriptionsApi } from "@/lib/api";

const formatPrice = (val) => {
  const safe = Number.isFinite(Number(val)) ? Number(val) : 0;
  return formatMoney(safe, {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  });
};

export default function PurchasePlanPage() {
  const [currentPlanId, setCurrentPlanId] = useState("free");
  const [activePlanId, setActivePlanId] = useState("");
  const [plans, setPlans] = useState([]);
  const [gateways, setGateways] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [selectedGateway, setSelectedGateway] = useState("");
  const [paymentDetails, setPaymentDetails] = useState({});
  const [paymentProof, setPaymentProof] = useState("");
  const [paymentProofName, setPaymentProofName] = useState("");
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [notice, setNotice] = useState("");
  const [planLoadError, setPlanLoadError] = useState("");
  const [backups, setBackups] = useState([]);
  const [backupBusy, setBackupBusy] = useState(false);
  const [backupError, setBackupError] = useState("");
  const [backupNotice, setBackupNotice] = useState("");

  useEffect(() => {
    let active = true;
    const paymentStatus = new URLSearchParams(window.location.search).get("payment");
    const paymentNotice = paymentStatus === "success"
      ? "Payment verified and your subscription is active."
      : paymentStatus === "pending"
        ? "Payment was received and is still being confirmed. Refresh in a moment."
        : ["failed", "cancelled"].includes(paymentStatus)
          ? "Payment was not completed. You can try again."
          : "";
    Promise.resolve().then(() => {
      if (active && paymentNotice) setNotice(paymentNotice);
    });
    if (paymentStatus) {
      const cleanUrl = new URL(window.location.href);
      cleanUrl.searchParams.delete("payment");
      window.history.replaceState({}, "", cleanUrl);
    }

    Promise.all([
      subscriptionsApi.entitlements(),
      subscriptionsApi.status(),
      subscriptionsApi.plans(),
      settingsApi.availableGateways(),
    ])
      .then(([{ entitlements }, status, { plans: availablePlans }, { gateways: paymentGateways }]) => {
        if (!active) return;
        if (entitlements?.tier) setCurrentPlanId(entitlements.tier);
        if (status?.plan?._id) setActivePlanId(String(status.plan._id));
        setPlans((availablePlans || []).map((plan) => {
          const offerPrice = Number(plan.offerPrice);
          const price = plan.priceEnabled === false
            ? 0
            : plan.offerPrice !== null && plan.offerPrice !== undefined && offerPrice > 0
              ? offerPrice
              : Number(plan.subscriptionPrice ?? plan.price ?? 0);
          const features = Array.isArray(plan.features)
            ? plan.features.map((feature) => typeof feature === "string"
              ? { label: feature, included: true }
              : { label: feature.label || feature.name || "", included: feature.included !== false })
              .filter((feature) => feature.label)
            : [];
          return {
            ...plan,
            id: String(plan._id),
            duration: `${Number(plan.durationInDays) || 30} Days`,
            price,
            features,
          };
        }));
        setGateways(paymentGateways || []);
      })
      .catch((error) => {
        if (active) setPlanLoadError(`Could not load subscription options: ${error.message}`);
      });
    backupsApi.list()
      .then(({ backups: items }) => {
        if (active) setBackups(items || []);
      })
      .catch((error) => {
        if (active) setBackupError(`Could not load backup history: ${error.message}`);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCreateBackup = async () => {
    setBackupBusy(true);
    setBackupError("");
    setBackupNotice("");
    try {
      const { backup } = await backupsApi.create();
      setBackups((current) => [backup, ...current]);
      setBackupNotice("Backup created and saved to the configured private storage.");
    } catch (error) {
      setBackupError(`Could not create backup: ${error.message}`);
    } finally {
      setBackupBusy(false);
    }
  };

  const handleDownloadBackup = async (backup) => {
    setBackupBusy(true);
    setBackupError("");
    try {
      await backupsApi.download(backup._id, backup.filename);
    } catch (error) {
      setBackupError(`Could not download backup: ${error.message}`);
    } finally {
      setBackupBusy(false);
    }
  };

  const handleConfirmPurchase = async (e) => {
    e.preventDefault();
    if (!selectedPlan) return;
    if (selectedPlan.price > 0 && !selectedGateway) {
      setCheckoutError("No payment method is currently available. Please contact support.");
      return;
    }
    setCheckoutBusy(true);
    setCheckoutError("");
    try {
      const result = await subscriptionsApi.checkout({
        planId: selectedPlan.id,
        gateway: selectedPlan.price === 0 ? undefined : selectedGateway,
        paymentDetails,
        proofImage: paymentProof || undefined,
      });
      if (result.checkoutUrl) {
        window.location.assign(result.checkoutUrl);
        return;
      }
      setNotice(result.message || "Subscription activated successfully.");
      setSelectedPlan(null);
      setActivePlanId(selectedPlan.id);
      setCurrentPlanId(selectedPlan.name.toLowerCase().includes("premium")
        ? "premium"
        : selectedPlan.name.toLowerCase().includes("standard") || selectedPlan.name.toLowerCase().includes("basic")
          ? "standard"
          : "free");
    } catch (error) {
      setCheckoutError(error.message || "Could not complete the subscription.");
    } finally {
      setCheckoutBusy(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="w-full max-w-full bg-white border border-slate-300 rounded-xl shadow-2xs overflow-hidden text-xs"
    >
      {/* Top Header */}
      <div className="px-4 sm:px-5 py-3.5 bg-slate-50/80 border-b border-slate-300 flex items-center justify-between gap-2">
        <h1 className="text-sm sm:text-base font-bold text-slate-800">
          Purchase Plan
        </h1>
      </div>

      {notice && (
        <div
          style={{
            backgroundColor: "var(--light)",
            color: "var(--primary)",
            borderColor: "var(--secondary)",
          }}
          className="mx-4 sm:mx-5 mt-4 px-3.5 py-2 rounded-lg border text-xs font-semibold flex items-center justify-between gap-2"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="btn btn-ghost btn-xs"
          >
            ✕
          </button>
        </div>
      )}
      {planLoadError && (
        <p role="alert" className="mx-4 sm:mx-5 mt-4 text-xs font-medium text-rose-700">
          {planLoadError}
        </p>
      )}

      {/* Pricing Cards Grid */}
      <div className="p-4 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto items-stretch">
          {plans.map((plan) => {
            const name = plan.name.toLowerCase();
            const planTier = name.includes("premium") || name.includes("pro") || name.includes("business")
              ? "premium"
              : name.includes("standard") || name.includes("basic")
                ? "standard"
                : "free";
            const isCurrent = activePlanId
              ? activePlanId === plan.id
              : currentPlanId === planTier;

            return (
              <div
                key={plan.id}
                style={{
                  borderColor: isCurrent ? "var(--primary)" : undefined,
                }}
                className={`relative flex flex-col bg-white rounded-xl border p-5 sm:p-6 transition-all ${
                  isCurrent
                    ? "border-2 shadow-sm"
                    : "border-slate-300 hover:border-slate-400"
                }`}
              >
                {/* Current Plan Ribbon Badge */}
                {isCurrent && (
                  <div className="absolute -top-2.5 right-3.5">
                    <span
                      style={{ backgroundColor: "var(--primary)" }}
                      className="inline-block px-2.5 py-1 rounded-t-md rounded-br-md text-[10px] font-semibold text-white shadow-2xs"
                    >
                      Current Plan
                    </span>
                    <span
                      style={{ borderTopColor: "var(--secondary)" }}
                      className="block w-0 h-0 border-t-[5px] border-r-[5px] border-r-transparent ml-auto"
                    />
                  </div>
                )}

                {/* Title, Duration & Price */}
                <div className="text-center pt-1 pb-4">
                  <h2 className="text-sm sm:text-base font-bold text-slate-900">
                    {plan.name}
                  </h2>
                  <p className="text-xs text-slate-600 mt-1">{plan.duration}</p>
                  <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-2.5 tabular-nums">
                    {formatPrice(plan.price)}
                  </p>
                </div>

                {/* Buy Now Button */}
                <div className="mb-5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlan(plan);
                      setCheckoutError("");
                      setPaymentDetails({});
                      setPaymentProof("");
                      setPaymentProofName("");
                    }}
                    style={
                      isCurrent
                        ? {
                            borderColor: "var(--primary)",
                            color: "var(--primary)",
                            backgroundColor: "var(--light)",
                          }
                        : undefined
                    }
                    disabled={isCurrent}
                    className="btn btn-sm h-9 w-full rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-medium text-xs transition disabled:cursor-not-allowed"
                  >
                    {isCurrent ? "Current Plan" : "Buy Now"}
                  </button>
                </div>

                {/* Features Checklist */}
                <ul className="space-y-2.5 text-xs text-slate-700 flex-1">
                  {plan.features.map((feat) => (
                    <li
                      key={feat.label}
                      className="flex items-center gap-2.5 leading-snug"
                    >
                      {feat.included ? (
                        <span
                          style={{ backgroundColor: "var(--primary)" }}
                          className="w-4 h-4 rounded-full flex items-center justify-center text-white shrink-0"
                        >
                          <FiCheck className="text-[10px] stroke-[3]" />
                        </span>
                      ) : (
                        <span className="w-4 h-4 rounded-full bg-rose-500 flex items-center justify-center text-white shrink-0">
                          <FiX className="text-[10px] stroke-[3]" />
                        </span>
                      )}
                      <span
                        className={
                          feat.included ? "text-slate-700" : "text-slate-600"
                        }
                      >
                        {feat.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          {plans.length === 0 && !planLoadError && (
            <p className="col-span-full py-8 text-center text-sm text-slate-500">No active plans are available right now.</p>
          )}
        </div>
        <section className="mx-auto mt-6 max-w-6xl rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
          <h2 className="font-bold text-slate-900">Support for your current plan</h2>
          <p className="mt-1">
            {currentPlanId === "premium"
              ? "Premium includes 24/7 priority WhatsApp and phone support."
              : currentPlanId === "standard"
                ? "Basic includes email and ticket support with a 24–48 hour response time."
                : "Free includes self-service FAQ and community support."}
          </p>
          {currentPlanId === "standard" && (
            <a
              href="mailto:somrat0983shajahan@gmail.com"
              className="mt-2 inline-block font-semibold text-blue-700 underline"
            >
              Email support: somrat0983shajahan@gmail.com
            </a>
          )}
          {currentPlanId === "premium" && (
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              <a
                href="https://wa.me/8801734292101"
                className="font-semibold text-blue-700 underline"
              >
                WhatsApp: 01734292101
              </a>
              <a
                href="tel:+8801734292101"
                className="font-semibold text-blue-700 underline"
              >
                Call: 01734292101
              </a>
              <a
                href="mailto:somrat0983shajahan@gmail.com"
                className="font-semibold text-blue-700 underline"
              >
                Email: somrat0983shajahan@gmail.com
              </a>
            </div>
          )}
        </section>
        <section className="mx-auto mt-4 max-w-6xl rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-700">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-slate-900">Backups</h2>
              <p className="mt-1">
                {currentPlanId === "premium"
                  ? "Daily backups are scheduled automatically to the configured storage."
                  : currentPlanId === "standard"
                    ? "Weekly backups are scheduled automatically to the configured storage."
                    : "Create a manual backup whenever you need one."}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCreateBackup}
              disabled={backupBusy}
              className="btn btn-sm h-9 rounded-md border border-blue-700 bg-blue-700 px-3 text-white hover:bg-blue-800"
            >
              {backupBusy ? "Working..." : "Create backup now"}
            </button>
          </div>
          {backupError && (
            <p role="alert" className="mt-3 text-rose-700">{backupError}</p>
          )}
          {backupNotice && (
            <p role="status" className="mt-3 text-emerald-700">{backupNotice}</p>
          )}
          {backups.length > 0 && (
            <ul className="mt-3 divide-y divide-slate-100">
              {backups.map((backup) => (
                <li
                  key={backup._id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2"
                >
                  <span>
                    {new Date(backup.createdAt).toLocaleString()} ·{" "}
                    {backup.type === "scheduled" ? "Scheduled" : "Manual"} ·{" "}
                    {Math.max(1, Math.round(Number(backup.size || 0) / 1024))} KB
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDownloadBackup(backup)}
                    disabled={backupBusy}
                    className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:text-blue-900"
                  >
                    <FiDownload aria-hidden="true" />
                    Download
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Purchase Confirmation Modal */}
      <AnimatePresence>
        {selectedPlan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPlan(null)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            />

            <motion.form
              onSubmit={handleConfirmPurchase}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="relative z-10 w-full max-w-md rounded-2xl bg-white border border-slate-300 shadow-xl overflow-hidden text-xs"
            >
              <div
                style={{
                  backgroundColor: "var(--light)",
                  color: "var(--primary)",
                }}
                className="px-4 py-3 flex items-center justify-between border-b border-slate-200/70"
              >
                <div className="flex items-center gap-2">
                  <FiShoppingBag className="text-sm" />
                  <h2 className="text-sm font-bold">
                      Subscribe to {selectedPlan.name}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setSelectedPlan(null)}
                  className="btn btn-ghost btn-xs btn-square"
                >
                  <FiX className="text-sm" />
                </button>
              </div>

              <div className="p-4 space-y-3 text-slate-700">
                <div className="rounded-xl border border-slate-300 bg-slate-50/70 p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Selected Plan:</span>
                    <span className="font-bold text-slate-900">
                      {selectedPlan.name}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Validity:</span>
                    <span className="font-semibold text-slate-800">
                      {selectedPlan.duration}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200">
                    <span className="text-slate-600">Total Amount:</span>
                    <span
                      style={{ color: "var(--primary)" }}
                      className="font-bold text-sm tabular-nums"
                    >
                      {formatPrice(selectedPlan.price)}
                    </span>
                  </div>
                </div>

                {selectedPlan.price > 0 && (
                  <div className="space-y-3">
                    <label className="form-control">
                      <span className="label-text mb-1 font-semibold">Payment method</span>
                      <select
                        required
                        value={selectedGateway}
                        onChange={(event) => {
                          setSelectedGateway(event.target.value);
                          setPaymentDetails({});
                          setPaymentProof("");
                          setPaymentProofName("");
                        }}
                        className="select select-bordered select-sm w-full"
                      >
                        <option value="">Select a payment method</option>
                        {gateways.map((gateway) => (
                          <option key={gateway.id} value={gateway.id}>{gateway.name}</option>
                        ))}
                      </select>
                    </label>
                    {gateways.find((gateway) => gateway.id === selectedGateway)?.isManual === "Yes" && (
                      <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
                        <p className="font-semibold">Manual payment details</p>
                        {gateways.find((gateway) => gateway.id === selectedGateway)?.instructions && (
                          <p className="text-slate-600">
                            {gateways.find((gateway) => gateway.id === selectedGateway).instructions.replace(/<[^>]*>/g, " ").trim()}
                          </p>
                        )}
                        {(gateways.find((gateway) => gateway.id === selectedGateway)?.customFields || []).map((field) => (
                          <label key={field.id} className="form-control">
                            <span className="label-text mb-1">{field.label}{field.requirement === "Required" ? " *" : ""}</span>
                            <input
                              required={field.requirement === "Required"}
                              value={paymentDetails[String(field.id)] || ""}
                              onChange={(event) => setPaymentDetails((current) => ({
                                ...current,
                                [String(field.id)]: event.target.value,
                              }))}
                              className="input input-bordered input-sm w-full"
                            />
                          </label>
                        ))}
                        {gateways.find((gateway) => gateway.id === selectedGateway)?.acceptImage === "Yes" && (
                          <label className="form-control">
                            <span className="label-text mb-1">Payment proof image (optional, max 1 MB)</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={(event) => {
                                const file = event.target.files?.[0];
                                event.target.value = "";
                                if (!file) return;
                                if (file.size > 1024 * 1024) {
                                  setCheckoutError("Payment proof image must be 1 MB or smaller.");
                                  return;
                                }
                                if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
                                  setCheckoutError("Upload a JPG, PNG, or WebP payment proof image.");
                                  return;
                                }
                                const reader = new FileReader();
                                reader.onload = () => {
                                  setPaymentProof(String(reader.result || ""));
                                  setPaymentProofName(file.name);
                                  setCheckoutError("");
                                };
                                reader.onerror = () => {
                                  setCheckoutError("Could not read the payment proof image.");
                                };
                                reader.readAsDataURL(file);
                              }}
                              className="file-input file-input-bordered file-input-sm w-full"
                            />
                            {paymentProofName && <span className="text-slate-500">{paymentProofName}</span>}
                          </label>
                        )}
                        <p className="text-amber-700">
                          Submitting these details will activate your subscription immediately.
                        </p>
                      </div>
                    )}
                  </div>
                )}
                {checkoutError && <p role="alert" className="text-rose-700">{checkoutError}</p>}

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlan(null);
                      setCheckoutError("");
                      setPaymentProof("");
                      setPaymentProofName("");
                    }}
                    className="btn btn-sm border border-slate-300 bg-white rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    style={{
                      backgroundColor: "var(--primary)",
                      borderColor: "var(--primary)",
                    }}
                    className="btn btn-sm border text-white rounded-md px-4 font-semibold"
                  >
                    {checkoutBusy ? "Processing..." : selectedPlan.price === 0 ? "Activate free plan" : selectedGateway === "manual" ? "Submit & activate" : "Continue to payment"}
                  </button>
                </div>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}