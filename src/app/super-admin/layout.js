import { Suspense } from "react";
import SuperAdminShell from "./SuperAdminShell";

export const instant = false;

export default function SuperAdminLayout({ children }) {
  return (
    <Suspense fallback={null}>
      <SuperAdminShell>{children}</SuperAdminShell>
    </Suspense>
  );
}