import { AlertTriangle } from "lucide-react";
import { Link } from "react-router-dom";
import { useSubscription } from "@/context/SubscriptionContext";

export default function SubscriptionBanner() {
  const { subscription, isActive, loading } = useSubscription();

  if (loading) return null;

  if (!subscription || subscription.status !== "active") {
    const message =
      subscription?.status === "expired"
        ? "Tu suscripción venció."
        : subscription?.status === "cancelled"
          ? "Cancelaste tu suscripción."
          : "Estás en el plan gratuito.";

    return (
      <div className="border-b border-amber-200 bg-amber-50" data-testid="subscription-banner">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 text-sm sm:px-6">
          <div className="flex items-center gap-2 text-amber-800">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{message} Actualiza a Pro para crear y gestionar proyectos.</span>
          </div>
          <Link
            to="/subscription"
            data-testid="banner-upgrade-link"
            className="whitespace-nowrap rounded-md bg-amber-600 px-3 py-1 text-xs font-semibold text-white hover:bg-amber-700"
          >
            Actualizar plan
          </Link>
        </div>
      </div>
    );
  }

  if (isActive && subscription.end_date) {
    const daysLeft = Math.ceil(
      (new Date(subscription.end_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    if (daysLeft <= 3) {
      return (
        <div className="border-b border-amber-200 bg-amber-50">
          <div className="mx-auto max-w-6xl px-4 py-2.5 text-sm text-amber-800 sm:px-6">
            Tu plan Pro vence en {daysLeft} {daysLeft === 1 ? "día" : "días"}.
          </div>
        </div>
      );
    }
  }

  return null;
}
