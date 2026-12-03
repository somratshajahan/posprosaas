import { Suspense } from "react";
import BusinessAdminShell from "./BusinessAdminShell";

export const instant = false;

export default function AdminLayout({ children }) {
  return (
    <Suspense fallback={null}>
      <BusinessAdminShell>{children}</BusinessAdminShell>
    </Suspense>
  );
}
