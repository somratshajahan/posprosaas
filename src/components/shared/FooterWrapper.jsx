"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import Footer from "./Footer";

function FooterInner() {
  const pathname = usePathname();

  if (pathname?.startsWith("/super-admin") || pathname?.includes("/admin")) {
    return null;
  }

  return <Footer />;
}

export default function FooterWrapper() {
  return (
    <Suspense fallback={null}>
      <FooterInner />
    </Suspense>
  );
}