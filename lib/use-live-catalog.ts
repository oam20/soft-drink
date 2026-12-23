"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ShowcaseProduct, showcaseProducts } from "@/config/showcase-data";
import { catalogApi, queryKeys } from "./api-client";
import { mergeApiProductsWithShowcase } from "./catalog-mapper";

export function useLiveCatalogProducts(
  options: { allowStaticFallback?: boolean; enabled?: boolean } = {}
): ShowcaseProduct[] {
  const catalogQuery = useQuery({
    queryKey: queryKeys.catalogProducts,
    queryFn: catalogApi.listProducts,
    enabled: options.enabled ?? true,
    staleTime: 120_000,
    retry: false,
  });

  return useMemo(() => {
    if (!catalogQuery.data?.data?.length && options.allowStaticFallback !== false) {
      return showcaseProducts;
    }
    return catalogQuery.data?.data?.length
      ? mergeApiProductsWithShowcase(catalogQuery.data.data)
      : [];
  }, [catalogQuery.data, options.allowStaticFallback]);
}
