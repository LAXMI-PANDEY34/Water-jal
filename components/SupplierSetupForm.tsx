"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, LocateFixed } from "lucide-react";
import { useLocale } from "@/hooks/useLocale";
import { INDIAN_CITIES } from "@/lib/format";
import { supplierSetupSchema } from "@/lib/validators";
import { saveSupplierProfileAction } from "@/app/supplier/actions";
import { ErrorBanner } from "./ErrorBanner";

export interface SupplierInitialData {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  service_radius_km: number;
  can_price: number;
  delivery_fee: number;
  is_available: boolean;
}

interface SupplierSetupFormProps {
  initialData: SupplierInitialData | null;
}

/**
 * Form for suppliers to create or update their water plant profile and pricing.
 */
export function SupplierSetupForm({ initialData }: SupplierSetupFormProps) {
  const { tr, locale } = useLocale();

  const [name, setName] = useState(initialData?.name ?? "");
  const [address, setAddress] = useState(initialData?.address ?? "");
  const [lat, setLat] = useState(initialData ? String(initialData.lat) : "25.5941");
  const [lng, setLng] = useState(initialData ? String(initialData.lng) : "85.1376");
  const [serviceRadiusKm, setServiceRadiusKm] = useState(
    initialData ? String(initialData.service_radius_km) : "5"
  );
  const [canPrice, setCanPrice] = useState(initialData ? String(initialData.can_price) : "40");
  const [deliveryFee, setDeliveryFee] = useState(
    initialData ? String(initialData.delivery_fee) : "10"
  );
  const [isAvailable, setIsAvailable] = useState(initialData?.is_available ?? true);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [savedMsg, setSavedMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);

  const handleDetectLocation = () => {
    setFormError("");
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setFormError(tr("locationDenied"));
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
        setLocating(false);
      },
      () => {
        setFormError(tr("locationDenied"));
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleCityFill = (cityId: string) => {
    const city = INDIAN_CITIES.find((item) => item.id === cityId);
    if (!city) return;
    setLat(String(city.lat));
    setLng(String(city.lng));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});
    setFormError("");
    setSavedMsg("");

    const parsed = supplierSetupSchema.safeParse({
      name,
      address,
      lat,
      lng,
      serviceRadiusKm,
      canPrice,
      deliveryFee,
      isAvailable,
    });

    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    setSaving(true);
    const result = await saveSupplierProfileAction(parsed.data);
    setSaving(false);

    if (!result.ok) {
      setFormError(result.error ?? tr("errorGeneric"));
      return;
    }

    setSavedMsg(tr("plantSaved"));
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{tr("supplierSetupTitle")}</h1>
            <p className="mt-1 text-sm text-slate-600">{tr("supplierSetupSubtitle")}</p>
          </div>
          {initialData ? (
            <Link
              href="/supplier/dashboard"
              className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              {tr("navSupplierDashboard")}
            </Link>
          ) : null}
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          {formError ? <ErrorBanner message={formError} /> : null}

          {savedMsg ? (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                {savedMsg}
              </span>
              <Link
                href="/supplier/dashboard"
                className="font-bold underline underline-offset-2 hover:text-emerald-950"
              >
                {tr("navSupplierDashboard")}
              </Link>
            </div>
          ) : null}

          <div>
            <label htmlFor="plant-name" className="block text-sm font-semibold text-slate-800">
              {tr("plantName")}
            </label>
            <input
              id="plant-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "err-plant-name" : undefined}
              className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
            />
            {fieldErrors.name ? (
              <p id="err-plant-name" className="mt-1 text-xs font-medium text-rose-700">
                {fieldErrors.name}
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="plant-address" className="block text-sm font-semibold text-slate-800">
              {tr("plantAddress")}
            </label>
            <textarea
              id="plant-address"
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              aria-invalid={Boolean(fieldErrors.address)}
              aria-describedby={fieldErrors.address ? "err-plant-address" : undefined}
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
            />
            {fieldErrors.address ? (
              <p id="err-plant-address" className="mt-1 text-xs font-medium text-rose-700">
                {fieldErrors.address}
              </p>
            ) : null}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={locating}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-sky-700 bg-white px-4 text-sm font-semibold text-sky-900 hover:bg-sky-50"
              >
                <LocateFixed className="h-4 w-4" aria-hidden="true" />
                <span>{locating ? tr("locating") : tr("detectPlantLocation")}</span>
              </button>

              <div className="flex items-center gap-2">
                <label htmlFor="plant-city-preset" className="text-xs font-semibold text-slate-700">
                  {tr("orChooseCity")}:
                </label>
                <select
                  id="plant-city-preset"
                  defaultValue=""
                  onChange={(e) => handleCityFill(e.target.value)}
                  className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
                >
                  <option value="" disabled>
                    {tr("selectCity")}
                  </option>
                  {INDIAN_CITIES.map((city) => (
                    <option key={city.id} value={city.id}>
                      {locale === "hi" ? city.nameHi : city.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="plant-lat" className="block text-sm font-semibold text-slate-800">
                  {tr("latitude")}
                </label>
                <input
                  id="plant-lat"
                  type="number"
                  step="any"
                  required
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.lat)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900"
                />
                {fieldErrors.lat ? (
                  <p className="mt-1 text-xs font-medium text-rose-700">{fieldErrors.lat}</p>
                ) : null}
              </div>

              <div>
                <label htmlFor="plant-lng" className="block text-sm font-semibold text-slate-800">
                  {tr("longitude")}
                </label>
                <input
                  id="plant-lng"
                  type="number"
                  step="any"
                  required
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.lng)}
                  className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900"
                />
                {fieldErrors.lng ? (
                  <p className="mt-1 text-xs font-medium text-rose-700">{fieldErrors.lng}</p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="plant-radius" className="block text-sm font-semibold text-slate-800">
                {tr("serviceRadiusKm")}
              </label>
              <input
                id="plant-radius"
                type="number"
                min={1}
                max={50}
                required
                value={serviceRadiusKm}
                onChange={(e) => setServiceRadiusKm(e.target.value)}
                aria-invalid={Boolean(fieldErrors.serviceRadiusKm)}
                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900"
              />
              {fieldErrors.serviceRadiusKm ? (
                <p className="mt-1 text-xs font-medium text-rose-700">
                  {fieldErrors.serviceRadiusKm}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="plant-price" className="block text-sm font-semibold text-slate-800">
                {tr("canPriceInr")}
              </label>
              <input
                id="plant-price"
                type="number"
                min={1}
                max={500}
                required
                value={canPrice}
                onChange={(e) => setCanPrice(e.target.value)}
                aria-invalid={Boolean(fieldErrors.canPrice)}
                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900"
              />
              {fieldErrors.canPrice ? (
                <p className="mt-1 text-xs font-medium text-rose-700">{fieldErrors.canPrice}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="plant-fee" className="block text-sm font-semibold text-slate-800">
                {tr("deliveryFeeInr")}
              </label>
              <input
                id="plant-fee"
                type="number"
                min={0}
                max={500}
                required
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(e.target.value)}
                aria-invalid={Boolean(fieldErrors.deliveryFee)}
                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900"
              />
              {fieldErrors.deliveryFee ? (
                <p className="mt-1 text-xs font-medium text-rose-700">{fieldErrors.deliveryFee}</p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <input
              id="plant-available"
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="h-5 w-5 rounded border-slate-300 text-sky-700"
            />
            <label htmlFor="plant-available" className="text-sm font-semibold text-slate-800">
              {tr("availableNow")}
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="min-h-12 w-full rounded-xl bg-sky-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? tr("savingPlant") : tr("savePlantProfile")}
          </button>
        </form>
      </div>
    </div>
  );
}
