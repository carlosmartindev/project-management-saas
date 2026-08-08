import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Subscription } from "@/types";
import * as subscriptionService from "@/services/subscriptionService";
import { useAuth } from "./AuthContext";

interface SubscriptionContextValue {
  subscription: Subscription | null;
  isActive: boolean;
  loading: boolean;
  refresh: () => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextValue | undefined>(undefined);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) {
      setSubscription(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await subscriptionService.getMySubscription();
      setSubscription(data);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const isActive = subscription?.status === "active";

  return (
    <SubscriptionContext.Provider value={{ subscription, isActive, loading, refresh }}>
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription(): SubscriptionContextValue {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) {
    throw new Error("useSubscription debe usarse dentro de <SubscriptionProvider>");
  }
  return ctx;
}
