"use client";

import { usePathname } from "next/navigation";
import { Suspense } from "react";
import Navbar from "./Navbar";

function NavbarInner() {
  const pathname = usePathname();

  if (pathname?.startsWith("/super-admin") || pathname?.includes("/admin")) {
    return null;
  }

  return <Navbar />;
}

export default function NavbarWrapper() {
  return (
    <Suspense fallback={null}>
      <NavbarInner />
    </Suspense>
  );
}