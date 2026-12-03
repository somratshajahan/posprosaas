"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import QRCode from "qrcode";
import { FiArrowLeft, FiPrinter } from "react-icons/fi";
import { getPublicAssetUrl, salesApi } from "@/lib/api";
import { formatMoney } from "@/lib/locale-context";
import { usePlatformSettings } from "@/lib/platform-settings-context";
import styles from "./CashMemo.module.css";

const formatAmount = (value) =>
  formatMoney(value, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function CashMemoPage() {
  const params = useParams();
  const router = useRouter();
  const routeSlug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug;
  const saleId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const baseHref = routeSlug ? `/${routeSlug}/admin` : "/admin";
  const { settings: platformSettings } = usePlatformSettings();
  const [sale, setSale] = useState(null);
  const [store, setStore] = useState({});
  const [businessSettings, setBusinessSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qrResult, setQrResult] = useState(null);
  const [shouldPrint] = useState(
    () =>
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("print") === "1"
  );

  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(() => {
        if (!saleId) {
          setError("Sale ID is missing.");
          return null;
        }
        return salesApi.get(saleId);
      })
      .then((result) => {
        if (!active || !result) return;
        setSale(result.sale);
        setStore(result.store || {});
        setBusinessSettings(result.settings || {});
        setError("");
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [saleId]);

  const storeLink = useMemo(() => {
    if (typeof window === "undefined") return "";
    const slug = routeSlug || store.slug;
    if (!slug) return "";
    return new URL(`/shop/${encodeURIComponent(slug)}`, window.location.origin).toString();
  }, [routeSlug, store.slug]);

  useEffect(() => {
    let active = true;
    if (!storeLink) return undefined;

    QRCode.toDataURL(storeLink, {
      errorCorrectionLevel: "M",
      margin: 1,
      width: 180,
    })
      .then((image) => {
        if (active) setQrResult({ storeLink, image, error: "" });
      })
      .catch((qrGenerationError) => {
        if (active) {
          setQrResult({
            storeLink,
            image: "",
            error: qrGenerationError.message,
          });
        }
      });

    return () => {
      active = false;
    };
  }, [storeLink]);

  const qrCode = qrResult?.storeLink === storeLink ? qrResult.image : "";
  const qrError = qrResult?.storeLink === storeLink ? qrResult.error : "";

  useEffect(() => {
    if (!shouldPrint || !sale || (!qrCode && !qrError)) return undefined;
    const timeout = window.setTimeout(() => {
      const images = Array.from(
        document.querySelectorAll("#cash-memo-root img")
      );
      Promise.all(
        images.map((image) =>
          typeof image.decode === "function"
            ? image.decode().catch(() => undefined)
            : Promise.resolve()
        )
      ).then(() => window.print());
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [shouldPrint, sale, qrCode, qrError]);

  const companyName =
    businessSettings.companyName ||
    businessSettings.businessName ||
    store.name ||
    store.storeName ||
    (routeSlug ? routeSlug.replace(/[-_]/g, " ") : "Business");
  const phone = businessSettings.phoneNumber || store.phone || "";
  const address = businessSettings.address || store.address || "";
  const email = businessSettings.email || store.email || "";
  const taxTitle = businessSettings.taxTitle || "GST";
  const logoPath =
    businessSettings.invoiceLogo ||
    businessSettings.businessLogo ||
    businessSettings.logo ||
    store.businessLogo ||
    store.logo ||
    platformSettings.invoiceLogo ||
    platformSettings.adminLogo;
  const logoUrl = logoPath ? getPublicAssetUrl(logoPath) : "";

  if (loading) {
    return (
      <div className="p-6 text-sm text-slate-600" role="status">
        Loading invoice…
      </div>
    );
  }

  if (error || !sale) {
    return (
      <div className="m-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error || "Sale not found."}
        <Link href={`${baseHref}/sales/sale-list`} className="ml-3 underline">
          Return to sales
        </Link>
      </div>
    );
  }

  const saleDate = sale.createdAt || sale.updatedAt;
  const items = Array.isArray(sale.items) ? sale.items : [];
  const subtotal = Number(sale.subtotal) || 0;
  const discountAmount = Number(sale.discountAmount) || 0;

  return (
    <div className={styles.page}>
      <style jsx global>{`
        @media print {
          @page {
            size: auto;
            margin: 4mm;
          }

          body * {
            visibility: hidden !important;
          }

          #cash-memo-root,
          #cash-memo-root * {
            visibility: visible !important;
          }

          #cash-memo-root {
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }

          .cash-memo-toolbar {
            display: none !important;
          }
        }
      `}</style>
      <div id="cash-memo-root" className={`${styles.printRoot} cash-memo-print`}>
        <div className={`${styles.toolbar} cash-memo-toolbar`}>
          <button
            type="button"
            onClick={() => router.back()}
            className={styles.actionButton}
          >
            <FiArrowLeft />
            Back
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className={styles.actionButton}
          >
            <FiPrinter />
            Print cash memo
          </button>
        </div>

        <article className={styles.receipt}>
          <header className={styles.storeHeader}>
            {logoUrl ? (
              <Image
                src={logoUrl}
                alt={`${companyName} logo`}
                width={92}
                height={64}
                unoptimized
                className={styles.logo}
              />
            ) : (
              <div className={styles.logoFallback} aria-hidden="true">
                {companyName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <h1 className={styles.storeName}>{companyName}</h1>
            {address && <p>{address}</p>}
            {phone && <p>Mobile: {phone}</p>}
            {email && <p>Email: {email}</p>}
            {businessSettings.taxNumber && (
              <p>
                {taxTitle}: {businessSettings.taxNumber}
              </p>
            )}
          </header>

          <div className={styles.invoiceTitle}>CASH MEMO</div>

          <section className={styles.invoiceInfo}>
            <div>
              <span>Invoice</span>
              <strong>#{sale.invoiceNo || sale._id}</strong>
            </div>
            <div>
              <span>Date</span>
              <strong>{formatDate(saleDate)}</strong>
            </div>
            <div>
              <span>Time</span>
              <strong>{formatTime(saleDate)}</strong>
            </div>
            <div>
              <span>Customer</span>
              <strong>{sale.customerName || "Cash"}</strong>
            </div>
            {sale.customerPhone && (
              <div>
                <span>Mobile</span>
                <strong>{sale.customerPhone}</strong>
              </div>
            )}
            <div>
              <span>Sales by</span>
              <strong>{sale.salesBy || "—"}</strong>
            </div>
          </section>

          <table className={styles.itemTable}>
            <thead>
              <tr>
                <th>SL</th>
                <th>Product</th>
                <th>Qty</th>
                <th>U.Price</th>
                <th>Discount</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => {
                const lineTotal =
                  Number(item.lineTotal) ||
                  Number(item.price || 0) * Number(item.quantity || 0);
                const itemDiscount =
                  subtotal > 0
                    ? (discountAmount * lineTotal) / subtotal
                    : 0;
                return (
                  <tr key={`${item.productId || item.name}-${index}`}>
                    <td>{index + 1}</td>
                    <td className={styles.productCell}>{item.name || "Item"}</td>
                    <td>{Number(item.quantity) || 0}</td>
                    <td>{formatAmount(item.price)}</td>
                    <td>{formatAmount(itemDiscount)}</td>
                    <td>{formatAmount(lineTotal)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <section className={styles.totals}>
            <div>
              <span>Subtotal</span>
              <strong>{formatAmount(sale.subtotal)}</strong>
            </div>
            <div>
              <span>{taxTitle}</span>
              <strong>{formatAmount(sale.gstAmount)}</strong>
            </div>
            <div>
              <span>Delivery cost</span>
              <strong>{formatAmount(sale.deliveryCost)}</strong>
            </div>
            <div>
              <span>Discount</span>
              <strong>-{formatAmount(sale.discountAmount)}</strong>
            </div>
            <div className={styles.grandTotal}>
              <span>Net payable</span>
              <strong>{formatAmount(sale.total)}</strong>
            </div>
            <div>
              <span>Paid</span>
              <strong>{formatAmount(sale.paidAmount)}</strong>
            </div>
            <div>
              <span>Due</span>
              <strong>{formatAmount(sale.dueAmount)}</strong>
            </div>
          </section>

          <p className={styles.paymentType}>
            Payment type: <strong>{sale.paymentType || "Cash"}</strong>
          </p>
          {businessSettings.invoiceNote && (
            <p className={styles.invoiceNote}>{businessSettings.invoiceNote}</p>
          )}
          <p className={styles.thankYou}>
            Thank you for allowing us to serve you.
            <br />
            Please keep this cash memo for exchange.
          </p>

          <footer className={styles.receiptFooter}>
            {qrCode ? (
              <Image
                src={qrCode}
                alt={`QR code for ${companyName} store`}
                width={92}
                height={92}
                unoptimized
                className={styles.qrCode}
              />
            ) : (
              qrError && (
                <p className={styles.qrError}>QR code unavailable: {qrError}</p>
              )
            )}
            {storeLink && <p className={styles.storeLink}>{storeLink}</p>}
            <p className={styles.developmentCredit}>
              {platformSettings.dynamicText || "Development By"}{" "}
              {platformSettings.dynamicLink ? (
                <a href={platformSettings.dynamicLink}>
                  {platformSettings.dynamicLinkText || "Smart IT"}
                </a>
              ) : (
                platformSettings.dynamicLinkText || "Smart IT"
              )}
            </p>
          </footer>
        </article>
      </div>
    </div>
  );
}
