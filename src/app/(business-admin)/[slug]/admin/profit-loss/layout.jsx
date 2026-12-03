import PlanAccessGuard from "@/components/auth/PlanAccessGuard";

export default function ProfitLossLayout({ children }) {
  return (
    <PlanAccessGuard minimumTier="premium">
      {children}
    </PlanAccessGuard>
  );
}
