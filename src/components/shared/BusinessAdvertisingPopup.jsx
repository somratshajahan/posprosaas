"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";
import { toast } from "sonner";
import { advertisingApi, getPublicAssetUrl } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

const DISPLAY_INTERVAL = 6 * 60 * 60 * 1000;

export default function BusinessAdvertisingPopup() {
  const { user } = useAuth();
  const [ads, setAds] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const businessKey = user?.slug || user?.storeId || user?.id || user?._id;
  const storageKey = businessKey
    ? `business-advertising-last-shown:${businessKey}`
    : null;

  useEffect(() => {
    if (!storageKey || user?.role === "super_admin") return undefined;

    let active = true;
    let timer;

    const checkAndShowAds = async () => {
      const lastShown = Number(localStorage.getItem(storageKey)) || 0;
      const waitUntilDue = lastShown + DISPLAY_INTERVAL - Date.now();
      if (lastShown && waitUntilDue > 0) {
        timer = window.setTimeout(checkAndShowAds, waitUntilDue);
        return;
      }

      try {
        const response = await advertisingApi.active();
        if (!active) return;

        const activeAds = (response.data || []).filter(
          (ad) => ad.status && ad.image
        );
        if (activeAds.length) {
          setAds(activeAds);
          setActiveIndex(0);
          setIsOpen(true);
          localStorage.setItem(storageKey, String(Date.now()));
        }
      } catch (error) {
        if (active) {
          toast.error(error.message || "Could not load advertisements.");
        }
      }

      if (active) {
        timer = window.setTimeout(checkAndShowAds, DISPLAY_INTERVAL);
      }
    };

    void checkAndShowAds();

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [storageKey, user?.role]);

  if (!isOpen || !ads.length) return null;

  const currentAd = ads[activeIndex];
  const showPrevious = () =>
    setActiveIndex((index) => (index - 1 + ads.length) % ads.length);
  const showNext = () => setActiveIndex((index) => (index + 1) % ads.length);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4"
      onClick={() => setIsOpen(false)}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Business advertisements"
        className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Advertisement
            </p>
            <h2 className="text-base font-bold text-slate-900">
              {currentAd.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close advertisements"
            className="btn btn-ghost btn-sm btn-circle text-slate-500"
          >
            <FiX />
          </button>
        </div>

        <div className="relative flex min-h-56 items-center justify-center bg-slate-50 p-3 sm:min-h-80 sm:p-5">
          <Image
            src={getPublicAssetUrl(currentAd.image)}
            alt={currentAd.name}
            width={1200}
            height={675}
            unoptimized
            className="max-h-[70vh] w-full rounded-lg object-contain"
          />

          {ads.length > 1 && (
            <>
              <button
                type="button"
                onClick={showPrevious}
                aria-label="Previous advertisement"
                className="btn btn-circle absolute left-5 border-0 bg-white/90 shadow-md"
              >
                <FiChevronLeft />
              </button>
              <button
                type="button"
                onClick={showNext}
                aria-label="Next advertisement"
                className="btn btn-circle absolute right-5 border-0 bg-white/90 shadow-md"
              >
                <FiChevronRight />
              </button>
            </>
          )}
        </div>

        {ads.length > 1 && (
          <p className="py-3 text-center text-xs text-slate-500">
            {activeIndex + 1} of {ads.length}
          </p>
        )}
      </section>
    </div>
  );
}
