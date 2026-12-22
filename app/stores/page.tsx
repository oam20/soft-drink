"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Navigation, Phone, Search } from "lucide-react";
import { ShowcaseShell } from "@/components/showcase/ShowcaseShell";
import { storesApi, queryKeys } from "@/lib/api-client";

export default function StoresPage() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const storesQuery = useQuery({
    queryKey: queryKeys.stores(query),
    queryFn: () => storesApi.list(location ? { latitude: location.latitude, longitude: location.longitude } : { city: query }),
  });

  const search = () => void storesQuery.refetch();
  const useLocation = () => {
    navigator.geolocation?.getCurrentPosition(
      (position) => setLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude }),
      () => setLocation(null),
    );
  };

  return (
    <ShowcaseShell>
      <div className="mx-auto max-w-[1120px] px-4 pb-20 pt-28 sm:px-6 sm:pt-32 lg:px-8">
        <div className="rounded-[32px] border border-white/65 bg-white/70 p-6 backdrop-blur-2xl sm:p-10">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0E0E10]/60">WHERE TO BUY</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-[#0E0E10]">Find Solara near you</h1>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="flex flex-1 gap-2">
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search city or pincode" className="min-h-[48px] flex-1 rounded-full border border-black/15 bg-white px-4 text-sm" />
              <button type="button" onClick={search} className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#0E0E10] px-5 text-sm font-bold text-white"><Search className="h-4 w-4" />Search</button>
            </div>
            <button type="button" onClick={useLocation} className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-black/15 bg-white px-5 text-sm font-bold text-[#0E0E10]"><Navigation className="h-4 w-4" />Use my location</button>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {(storesQuery.data || []).map((store) => (
              <article key={store.id} className="rounded-2xl border border-black/10 bg-white/80 p-5">
                <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-wider text-[#0E0E10]/55">{store.store_type}</p><h2 className="mt-1 text-xl font-bold text-[#0E0E10]">{store.name}</h2></div><MapPin className="h-5 w-5 text-[var(--brand-primary)]" /></div>
                <p className="mt-3 text-sm text-[#0E0E10]/70">{store.address}, {store.city}, {store.pincode}</p>
                {store.distance_km !== null && <p className="mt-2 text-xs font-bold text-emerald-700">{store.distance_km} km away</p>}
                <div className="mt-4 flex flex-wrap gap-2 text-xs text-[#0E0E10]/70">{store.phone && <a href={`tel:${store.phone}`} className="inline-flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{store.phone}</a>}{store.hours && <span>{store.hours}</span>}</div>
                {store.directions_url && <a href={store.directions_url} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-full border border-black/15 px-4 text-xs font-bold">Directions <Navigation className="h-3.5 w-3.5" /></a>}
              </article>
            ))}
          </div>
          {!storesQuery.isLoading && storesQuery.data?.length === 0 && <p className="mt-8 text-center text-sm text-[#0E0E10]/65">No active stockists found. Try another city or pincode.</p>}
        </div>
      </div>
    </ShowcaseShell>
  );
}
