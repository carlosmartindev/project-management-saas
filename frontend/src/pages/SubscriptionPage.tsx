import { useState } from "react";
import { CheckCircle2, Zap } from "lucide-react";
import { useSubscription } from "@/context/SubscriptionContext";
import * as subscriptionService from "@/services/subscriptionService";
import Badge from "@/components/ui/Badge";
import CheckoutModal from "@/components/subscription/CheckoutModal";
import type { SubscriptionPlan } from "@/types";

const plans: {
  id: SubscriptionPlan;
  name: string;
  price: string;
  period: string;
  highlight?: boolean;
}[] = [
  { id: "monthly", name: "Mensual", price: "$9.99", period: "/ mes" },
  { id: "annual", name: "Anual", price: "$95.99", period: "/ año", highlight: true },
];

export default function SubscriptionPage() {
  const { subscription, isActive, refresh } = useSubscription();
  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlan | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleCancel() {
    setBusy(true);
    try {
      await subscriptionService.cancelSubscription();
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleMockExpire() {
    setBusy(true);
    try {
      await subscriptionService.mockExpire();
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Suscripción</h1>
        <p className="mt-1 text-sm text-slate-500">
          Desbloquea la creación y gestión de proyectos, colaboradores y el widget de clima.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Estado actual</p>
            <div className="mt-1 flex items-center gap-2">
              {isActive ? (
                <Badge variant="success">Activa</Badge>
              ) : subscription?.status === "expired" ? (
                <Badge variant="danger">Vencida</Badge>
              ) : subscription?.status === "cancelled" ? (
                <Badge variant="warning">Cancelada</Badge>
              ) : (
                <Badge variant="neutral">Sin plan</Badge>
              )}
              {subscription?.plan && (
                <span className="text-sm capitalize text-slate-600">
                  Plan {subscription.plan === "monthly" ? "mensual" : "anual"}
                </span>
              )}
            </div>
            {subscription?.end_date && (
              <p className="mt-1 text-xs text-slate-400">
                {isActive ? "Vence" : "Venció"} el{" "}
                {new Date(subscription.end_date).toLocaleDateString("es-MX")}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {isActive && (
              <button
                onClick={handleCancel}
                disabled={busy}
                data-testid="cancel-subscription-button"
                className="rounded-lg border border-danger-200 px-3 py-1.5 text-sm font-medium text-danger-600 hover:bg-danger-50 disabled:opacity-50"
              >
                Cancelar suscripción
              </button>
            )}
            {isActive && (
              <button
                onClick={handleMockExpire}
                disabled={busy}
                title="Endpoint de utilería solo para demo/testing"
                data-testid="mock-expire-button"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-50"
              >
                Simular expiración (demo)
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {plans.map((plan) => (
          <div
            key={plan.id}
            data-testid={`plan-card-${plan.id}`}
            className={`relative rounded-xl border p-6 ${
              plan.highlight ? "border-brand-400 bg-brand-50/40" : "border-slate-200 bg-white"
            }`}
          >
            {plan.highlight && (
              <span className="absolute -top-3 left-6 rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                Ahorra 20%
              </span>
            )}
            <div className="flex items-center gap-2 text-slate-900">
              <Zap className="h-4 w-4 text-brand-600" />
              <h3 className="font-semibold">{plan.name}</h3>
            </div>
            <p className="mt-3">
              <span className="text-3xl font-bold text-slate-900">{plan.price}</span>
              <span className="text-sm text-slate-500">{plan.period}</span>
            </p>
            <ul className="mt-4 space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success-500" />
                Proyectos y tareas ilimitados
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success-500" />
                Colaboradores ilimitados
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-success-500" />
                Widget de clima en el dashboard
              </li>
            </ul>
            <button
              onClick={() => setCheckoutPlan(plan.id)}
              data-testid={`select-plan-${plan.id}`}
              className="mt-6 w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              {isActive && subscription?.plan === plan.id ? "Renovar" : "Elegir plan"}
            </button>
          </div>
        ))}
      </div>

      <CheckoutModal
        plan={checkoutPlan}
        onClose={() => setCheckoutPlan(null)}
        onSuccess={async () => {
          setCheckoutPlan(null);
          await refresh();
        }}
      />
    </div>
  );
}
