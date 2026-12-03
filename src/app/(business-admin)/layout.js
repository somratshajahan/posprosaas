"use client";

import { Suspense } from "react";

export default function BusinessAdminGroupLayout({ children }) {
  return (
    <Suspense fallback={null}>
      {children}
    </Suspense>
  );
}