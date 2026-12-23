"use client";

import { useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ShowcaseProduct, showcaseProducts } from "@/config/showcase-data";
import { ApiCart, ApiCartLine, cartApi, queryKeys } from "./api-client";

const FREE_SHIPPING_THRESHOLD_PAISE = 49900;
const FLAT_SHIPPING_PAISE = 4900;

export const CART_MUTATION_KEY = ["cart", "mutate"] as const;

function buildCartWithSummary(prevId: string | null, items: ApiCartLine[]): ApiCart {
  const subtotal = items.reduce((sum, item) => sum + item.line_total_paise, 0);
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD_PAISE ? 0 : FLAT_SHIPPING_PAISE;
  const remaining =
    subtotal >= FREE_SHIPPING_THRESHOLD_PAISE ? 0 : FREE_SHIPPING_THRESHOLD_PAISE - subtotal;

  return {
    id: prevId,
    items,
    summary: {
      subtotal_paise: subtotal,
      discount_paise: 0,
      shipping_paise: shipping,
      tax_included_paise: 0,
      total_paise: subtotal + shipping,
      free_shipping_remaining_paise: remaining,
    },
    warnings: [],
  };
}

function recomputeOptimisticQty(prev: ApiCart, itemId: string, qty: number): ApiCart {
  const updatedItems = prev.items
    .map((item) => {
      if (item.id !== itemId) return item;
      const clampedQty = Math.min(qty, item.max_qty > 0 ? item.max_qty : 999);
      return {
        ...item,
        qty: clampedQty,
        line_total_paise: item.unit_price_paise * clampedQty,
      };
    })
    .filter((item) => item.qty > 0);

  return buildCartWithSummary(prev.id, updatedItems);
}

function mergeOptimisticAdds(
  prev: ApiCart | undefined,
  entries: Array<{ sku: string; qty: number }>,
  catalog: ShowcaseProduct[]
): ApiCart {
  const baseItems: ApiCartLine[] = prev ? prev.items.map((it) => ({ ...it })) : [];

  for (const entry of entries) {
    const existing = baseItems.find((it) => it.sku === entry.sku);
    if (existing) {
      const nextQty = existing.qty + entry.qty;
      existing.qty = nextQty;
      existing.line_total_paise = existing.unit_price_paise * nextQty;
      continue;
    }
    const prod =
      catalog.find((p) => p.sku === entry.sku) ??
      showcaseProducts.find((p) => p.sku === entry.sku) ??
      (entry.sku.includes("CRN") ? showcaseProducts[1] : showcaseProducts[0]);
    const unitPrice = prod?.pricePaise ?? 12000;
    baseItems.push({
      id: `optimistic-${entry.sku}`,
      variant_id: prod?.variantId ?? entry.sku,
      sku: entry.sku,
      product_slug: prod?.slug ?? "zuko-lemon-ginger",
      product_name: prod?.name ?? "ZUKO",
      variant_label: prod?.variantLabel ?? "300 ml Glass Bottle",
      image_url: prod?.image ?? null,
      qty: entry.qty,
      unit_price_paise: unitPrice,
      line_total_paise: unitPrice * entry.qty,
      max_qty: prod?.stockCount ?? 100,
    });
  }

  return buildCartWithSummary(prev?.id ?? null, baseItems);
}

/**
 * Shared cart quantity/removal mutations with instant optimistic updates
 * and sequence protection against rapid clicks.
 */
export function useCartMutations({
  onError,
  onSuccess,
}: {
  onError?: (message: string) => void;
  onSuccess?: () => void;
} = {}) {
  const queryClient = useQueryClient();
  const pendingUpdatesRef = useRef(0);

  const updateMutation = useMutation({
    mutationKey: CART_MUTATION_KEY,
    mutationFn: ({ itemId, qty }: { itemId: string; qty: number }) =>
      qty <= 0 ? cartApi.removeItem(itemId) : cartApi.updateQty(itemId, qty),
    onMutate: async ({ itemId, qty }) => {
      pendingUpdatesRef.current += 1;
      await queryClient.cancelQueries({ queryKey: queryKeys.cart });
      const previousCart = queryClient.getQueryData<ApiCart>(queryKeys.cart);
      if (previousCart) {
        queryClient.setQueryData<ApiCart>(
          queryKeys.cart,
          recomputeOptimisticQty(previousCart, itemId, qty)
        );
      }
      return { previousCart };
    },
    onSuccess: (cart) => {
      onSuccess?.();
      if (pendingUpdatesRef.current <= 1) {
        queryClient.setQueryData(queryKeys.cart, cart);
      }
    },
    onError: (_err, _vars, context) => {
      if (pendingUpdatesRef.current <= 1 && context?.previousCart) {
        queryClient.setQueryData(queryKeys.cart, context.previousCart);
      }
      onError?.("Unable to update bag item right now.");
    },
    onSettled: () => {
      pendingUpdatesRef.current = Math.max(0, pendingUpdatesRef.current - 1);
    },
  });

  const addMutation = useMutation({
    mutationKey: CART_MUTATION_KEY,
    mutationFn: (sku: string) => cartApi.addItem({ sku, qty: 1 }),
    onSuccess: (cart) => {
      onSuccess?.();
      queryClient.setQueryData(queryKeys.cart, cart);
    },
    onError: () => {
      onError?.("Could not add to bag right now. Please try again shortly.");
    },
  });

  return { updateMutation, addMutation };
}

/**
 * Adds one or many SKUs (e.g. The ZUKO Duo) in a single HTTP request,
 * updating the cart cache and opening the drawer immediately on click.
 */
export function useAddToBagMutation({
  catalog,
  onOpenCart,
  onSuccess,
  onError,
}: {
  catalog: ShowcaseProduct[];
  onOpenCart?: () => void;
  onSuccess?: () => void;
  onError?: (message: string) => void;
}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: CART_MUTATION_KEY,
    mutationFn: async (
      input: string | Array<{ sku: string; qty: number }>
    ): Promise<ApiCart> => {
      if (typeof input === "string") {
        return cartApi.addItem({ sku: input, qty: 1 });
      }
      if (input.length === 1) {
        return cartApi.addItem({ sku: input[0].sku, qty: input[0].qty });
      }
      return cartApi.addItems(input);
    },
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.cart });
      const previousCart = queryClient.getQueryData<ApiCart>(queryKeys.cart);
      const entries =
        typeof input === "string" ? [{ sku: input, qty: 1 }] : input;
      queryClient.setQueryData<ApiCart>(
        queryKeys.cart,
        mergeOptimisticAdds(previousCart, entries, catalog)
      );
      onOpenCart?.();
      return { previousCart };
    },
    onSuccess: (cart) => {
      onSuccess?.();
      queryClient.setQueryData(queryKeys.cart, cart);
    },
    onError: (_err, _vars, context) => {
      if (context?.previousCart) {
        queryClient.setQueryData(queryKeys.cart, context.previousCart);
      }
      onError?.("Could not add to bag right now. Please try again shortly.");
    },
  });
}
