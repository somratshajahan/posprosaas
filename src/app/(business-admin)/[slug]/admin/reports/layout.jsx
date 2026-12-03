import PlanAccessGuard from "@/components/auth/PlanAccessGuard";

export default function ReportsLayout({ children }) {
  return (
    <PlanAccessGuard minimumTier="standard">
      {children}
    </PlanAccessGuard>
  );
}
