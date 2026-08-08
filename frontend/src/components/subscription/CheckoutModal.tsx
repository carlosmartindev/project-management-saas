import { useState, type FormEvent } from "react";
import { CreditCard, Loader2, X } from "lucide-react";
import * as subscriptionService from "@/services/subscriptionService";
import type { SubscriptionPlan } from "@/types";

interface Props {
  plan: SubscriptionPlan | null;
  onClose: () => void;
  onSuccess: () => void;
}

type Status = "idle" | "processing" | "success" | "error";

export default function CheckoutModal({ plan, onClose, onSuccess }: Props) {
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  if (!plan) return null;

  function reset() {
    setStatus("idle");
    setCardNumber("");
    setExpiry("");
    setCvc("");
    setErrorMessage("");
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("processing");

    // Simula el retraso de red de una pasarela de pago real (~1.5s)
    await new Promise((resolve) => setTimeout(resolve, 1500));

    try {
      await subscriptionService.subscribe({
        plan: plan as SubscriptionPlan,
        card_number: cardNumber.replace(/\s/g, ""),
        card_expiry: expiry,
        card_cvc: cvc,
      });
      setStatus("success");
      setTimeout(() => {
        reset();
        onSuccess();
      }, 1200);
    } catch {
      setStatus("error");
      setErrorMessage("Pago rechazado. Prueba con la tarjeta de demo 4242 4242 4242 4242.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-brand-600" />
            <h2 className="text-lg font-semibold text-slate-900">
              Pago simulado — plan {plan === "monthly" ? "mensual" : "anual"}
            </h2>
          </div>
          <button
            onClick={handleClose}
            aria-label="Cerrar"
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {status === "success" ? (
          <div className="flex flex-col items-center py-8 text-center" data-testid="payment-success">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-success-100 text-success-600">
              <CreditCard className="h-6 w-6" />
            </div>
            <p className="font-medium text-slate-900">¡Pago aprobado!</p>
            <p className="mt-1 text-sm text-slate-500">Tu plan ya está activo.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
              Modo demo: usa <span className="font-mono font-medium">4242 4242 4242 4242</span>{" "}
              para un pago exitoso. Cualquier otro número simula un rechazo.
            </p>
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Número de tarjeta
              </label>
              <input
                required
                maxLength={19}
                data-testid="card-number-input"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="4242 4242 4242 4242"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="block text-sm font-medium text-slate-700">Expiración</label>
                <input
                  required
                  data-testid="card-expiry-input"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  placeholder="MM/AA"
                  maxLength={5}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-slate-700">CVC</label>
                <input
                  required
                  data-testid="card-cvc-input"
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value)}
                  placeholder="123"
                  maxLength={4}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100"
                />
              </div>
            </div>

            {status === "error" && <p className="text-sm text-danger-600">{errorMessage}</p>}

            <button
              type="submit"
              disabled={status === "processing"}
              data-testid="pay-now-button"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-70"
            >
              {status === "processing" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Procesando pago...
                </>
              ) : (
                "Pagar ahora"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
