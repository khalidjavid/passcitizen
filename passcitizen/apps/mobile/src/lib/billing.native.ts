// iPhone and Android: Apple / Google in-app purchase through RevenueCat (both stores require their
// own billing for digital content). With no RevenueCat key set, it runs in demo mode: no charge.
import { Platform } from "react-native";
import Purchases from "react-native-purchases";
import { entitlementId, storeProductId } from "@passcitizen/core";
import type { Billing, PurchaseResult } from "./billing-types";

const KEY = Platform.OS === "ios" ? process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY : process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY;
let configured = false;

function ready(): boolean {
  if (!KEY) return false;
  if (!configured) {
    Purchases.configure({ apiKey: KEY });
    configured = true;
  }
  return true;
}

async function product(packId: string) {
  const [p] = await Purchases.getProducts([storeProductId(packId)], Purchases.PRODUCT_CATEGORY.NON_SUBSCRIPTION);
  return p;
}

export const billing: Billing = {
  demo: !KEY,
  async priceLabel(packId) {
    if (!ready()) return null;
    try {
      return (await product(packId))?.priceString ?? null;
    } catch {
      return null;
    }
  },
  async buy(packId): Promise<PurchaseResult> {
    if (!ready()) return { status: "unlocked", source: "demo" };
    try {
      const p = await product(packId);
      if (!p) return { status: "error", message: "This purchase isn't available right now." };
      const { customerInfo } = await Purchases.purchaseStoreProduct(p);
      return customerInfo.entitlements.active[entitlementId(packId)]
        ? { status: "unlocked", source: "app-store" }
        : { status: "error", message: "The purchase didn't complete." };
    } catch (e) {
      if ((e as { userCancelled?: boolean }).userCancelled) return { status: "cancelled" };
      return { status: "error", message: "The purchase didn't complete. You haven't been charged." };
    }
  },
  async restore(packId) {
    if (!ready()) return { status: "error", message: "Nothing to restore in demo mode." };
    try {
      const info = await Purchases.restorePurchases();
      return info.entitlements.active[entitlementId(packId)]
        ? { status: "unlocked", source: "app-store" }
        : { status: "error", message: "No earlier purchase found for this Apple ID / Google account." };
    } catch {
      return { status: "error", message: "Couldn't reach the store. Try again." };
    }
  },
  async identify(userId) {
    if (!ready()) return;
    try {
      if (userId) await Purchases.logIn(userId);
      else if (!(await Purchases.isAnonymous())) await Purchases.logOut();
    } catch {
      // Not fatal: purchases still work on this device.
    }
  },
  async completeWebCheckout() {
    return { status: "error", message: "Not used on phones." };
  },
};
