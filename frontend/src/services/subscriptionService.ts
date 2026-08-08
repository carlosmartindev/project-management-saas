import api from "./api";
import type { Subscription, SubscriptionPlan } from "@/types";

export async function getMySubscription(): Promise<Subscription | null> {
  const { data } = await api.get("/subscriptions/me");
  return data;
}

export async function subscribe(payload: {
  plan: SubscriptionPlan;
  card_number: string;
  card_expiry: string;
  card_cvc: string;
}): Promise<Subscription> {
  const { data } = await api.post("/subscriptions/subscribe", payload);
  return data;
}

export async function cancelSubscription(): Promise<Subscription> {
  const { data } = await api.post("/subscriptions/cancel");
  return data;
}

export async function mockExpire(): Promise<Subscription> {
  const { data } = await api.post("/subscriptions/mock-expire");
  return data;
}
