"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Droplets, LocateFixed, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toSafeErrorMessage } from "@/lib/errors";
import { INDIAN_CITIES } from "@/lib/format";
import { nearbyQuerySchema } from "@/lib/validators";
import { useLocale } from "@/hooks/useLocale";
import { useDebounce } from "@/hooks/useDebounce";
import type { NearbySupplierResult } from "@/types/database";
import { SupplierCard } from "./SupplierCard";
import { LoadingSkeleton } from "./LoadingSkeleton";
import { EmptyState } from "./EmptyState";
import { ErrorBanner } from "./ErrorBanner";

async function queryNearbySuppliers(
  lat: number,
  lng: number,
  radius: number
): Promise<{ data: NearbySupplierResult[]; error: string }> {
  const parsed = nearbyQuerySchema.safeParse({ lat, lng, radiusKm: radius });
  if (!parsed.success) {
    return {
      data: [],
      error: parsed.error.issues[0]?.message ?? "Invalid search parameters.",
    };
  }

  try {
    const supabase = createClient();
    const { data, error } = await supabase.rpc("nearby_suppliers", {
      user_lat: parsed.data.lat,
      user_lng: parsed.data.lng,
      radius_km: parsed.data.radiusKm,
    });

    if (error) {
      return {
        data: [],
        error: toSafeErrorMessage(error, "queryNearbySuppliers.rpc"),
      };
    }

    return { data: (data ?? []) as NearbySupplierResult[], error: "" };
  } catch (err) {
    return {
      data: [],
      error: toSafeErrorMessage(err, "queryNearbySuppliers"),
    };
  }
}

/**
 * Nearby 20L water supplier discovery view using browser GPS or Indian city dropdown fallback.
 */
export function FindSuppliersView() {
  const { tr, locale } = useLocale();

  const [selectedCityId, setSelectedCityId] = useState<string>("patna");
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: INDIAN_CITIES[0].lat,
    lng: INDIAN_CITIES[0].lng,
  });
  const [radiusKm, setRadiusKm] = useState<number>(10);
  const debouncedRadius = useDebounce(radiusKm, 300);

  const [suppliers, setSuppliers] = useState<NearbySupplierResult[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [locating, setLocating] = useState<boolean>(false);
  const [locationNotice, setLocationNotice] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  const runSearch = useCallback(async (lat: number, lng: number, radius: number) => {
    setLoading(true);
    setErrorMsg("");
    const result = await queryNearbySuppliers(lat, lng, radius);
    setSuppliers(result.data);
    setErrorMsg(result.error);
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;

    void queryNearbySuppliers(coords.lat, coords.lng, debouncedRadius).then((result) => {
      if (cancelled) return;
      setSuppliers(result.data);
      setErrorMsg(result.error);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [coords.lat, coords.lng, debouncedRadius]);

  const handleCityChange = (cityId: string) => {
    setSelectedCityId(cityId);
    const city = INDIAN_CITIES.find((item) => item.id === cityId);
    if (city) {
      setLocationNotice("");
      setLoading(true);
      setCoords({ lat: city.lat, lng: city.lng });
    }
  };

  const handleRadiusChange = (nextRadius: number) => {
    setLoading(true);
    setRadiusKm(nextRadius);
  };

  const handleUseLocation = () => {
    setErrorMsg("");
    setLocationNotice("");

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationNotice(tr("locationDenied"));
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setSelectedCityId("gps");
        setLoading(true);
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationNotice(
          `${tr("locationDetected")} (${position.coords.latitude.toFixed(3)}, ${position.coords.longitude.toFixed(3)})`
        );
        setLocating(false);
      },
      () => {
        setLocationNotice(tr("locationDenied"));
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{tr("findTitle")}</h1>
        <p className="mt-1.5 text-sm text-slate-600">{tr("findSubtitle")}</p>

        <div className="mt-6 grid gap-4 md:grid-cols-3 md:items-end">
          <div>
            <button
              type="button"
              onClick={handleUseLocation}
              disabled={locating}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 text-sm font-semibold text-white transition hover:bg-sky-800 disabled:opacity-60"
            >
              <LocateFixed className="h-4 w-4" aria-hidden="true" />
              <span>{locating ? tr("locating") : tr("useMyLocation")}</span>
            </button>
          </div>

          <div>
            <label htmlFor="city-select" className="block text-sm font-semibold text-slate-800">
              {tr("orChooseCity")}
            </label>
            <select
              id="city-select"
              value={selectedCityId}
              onChange={(e) => handleCityChange(e.target.value)}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900"
            >
              {selectedCityId === "gps" ? (
                <option value="gps">{tr("locationDetected")}</option>
              ) : null}
              {INDIAN_CITIES.map((city) => (
                <option key={city.id} value={city.id}>
                  {locale === "hi" ? city.nameHi : city.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="radius-select" className="block text-sm font-semibold text-slate-800">
              {tr("radiusLabel")}: <span className="font-bold text-sky-800">{radiusKm} km</span>
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <select
                id="radius-select"
                value={radiusKm}
                onChange={(e) => handleRadiusChange(Number(e.target.value))}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900"
              >
                <option value={3}>3 km</option>
                <option value={5}>5 km</option>
                <option value={10}>10 km</option>
                <option value={20}>20 km</option>
                <option value={35}>35 km</option>
              </select>
              <button
                type="button"
                onClick={() => void runSearch(coords.lat, coords.lng, radiusKm)}
                aria-label={tr("searchSuppliers")}
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 px-3.5 text-slate-800 hover:bg-slate-100"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {locationNotice ? (
          <p role="status" aria-live="polite" className="mt-3 text-xs font-medium text-sky-900">
            {locationNotice}
          </p>
        ) : null}
      </div>

      <div className="mt-8">
        {errorMsg ? (
          <ErrorBanner
            message={errorMsg}
            onRetry={() => void runSearch(coords.lat, coords.lng, radiusKm)}
          />
        ) : loading ? (
          <LoadingSkeleton count={3} label={tr("searching")} />
        ) : suppliers.length === 0 ? (
          <EmptyState
            icon={<Droplets className="h-7 w-7" />}
            title={tr("noSuppliersTitle")}
            description={tr("noSuppliersDesc")}
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {suppliers.map((supplier) => (
              <SupplierCard key={supplier.id} supplier={supplier} locale={locale} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
