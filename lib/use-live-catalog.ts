"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ShowcaseProduct, showcaseProducts } from "@/config/showcase-data";
import { catalogApi, queryKeys } from "./api-client";
import { mergeApiProductsWithShowcase } from "./catalog-mapper";

export function useLiveCatalogProducts(): ShowcaseProduct[] {
  const catalogQuery = useQuery({
    queryKey: queryKeys.catalogProducts,
    queryFn: catalogApi.listProducts,
    retry: false,
  });

  return useMemo(() => {
    if (!catalogQuery.data?.data?.length) {
      return showcaseProducts;
    }
    return mergeApiProductsWithShowcase(catalogQuery.data.data);
  }, [catalogQuery.data]);
}
