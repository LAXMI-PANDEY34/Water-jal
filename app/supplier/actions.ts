"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { toSafeErrorMessage } from "@/lib/errors";
import { orderStatusUpdateSchema, supplierSetupSchema } from "@/lib/validators";
import type { OrderStatus } from "@/types/database";

export interface ActionResult {
  ok: boolean;
  error?: string;
}

/**
 * Creates or updates the authenticated supplier's water plant profile.
 * Never writes the database-managed `location` column (filled by Postgres trigger).
 */
export async function saveSupplierProfileAction(input: {
  name: string;
  address: string;
  lat: number;
  lng: number;
  serviceRadiusKm: number;
  canPrice: number;
  deliveryFee: number;
  isAvailable: boolean;
}): Promise<ActionResult> {
  const parsed = supplierSetupSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid plant details" };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { ok: false, error: "Please log in to save your plant profile." };
    }

    const { data: existing, error: fetchError } = await supabase
      .from("suppliers")
      .select("id")
      .eq("owner_id", user.id)
      .maybeSingle();

    if (fetchError) {
      return {
        ok: false,
        error: toSafeErrorMessage(fetchError, "saveSupplierProfileAction.fetch"),
      };
    }

    const payload = {
      name: parsed.data.name,
      address: parsed.data.address,
      lat: parsed.data.lat,
      lng: parsed.data.lng,
      service_radius_km: parsed.data.serviceRadiusKm,
      can_price: parsed.data.canPrice,
      delivery_fee: parsed.data.deliveryFee,
      is_available: parsed.data.isAvailable,
    };

    if (existing) {
      const { error } = await supabase
        .from("suppliers")
        .update(payload)
        .eq("id", existing.id)
        .eq("owner_id", user.id);

      if (error) {
        return {
          ok: false,
          error: toSafeErrorMessage(error, "saveSupplierProfileAction.update"),
        };
      }
    } else {
      const { error } = await supabase.from("suppliers").insert({
        owner_id: user.id,
        ...payload,
      });

      if (error) {
        return {
          ok: false,
          error: toSafeErrorMessage(error, "saveSupplierProfileAction.insert"),
        };
      }
    }

    revalidatePath("/supplier/setup");
    revalidatePath("/supplier/dashboard");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: toSafeErrorMessage(err, "saveSupplierProfileAction"),
    };
  }
}

/**
 * Toggles whether the supplier's plant is currently accepting orders.
 */
export async function toggleSupplierAvailabilityAction(
  supplierId: string,
  isAvailable: boolean
): Promise<ActionResult> {
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { ok: false, error: "Authentication required." };
    }

    const { error } = await supabase
      .from("suppliers")
      .update({ is_available: isAvailable })
      .eq("id", supplierId)
      .eq("owner_id", user.id);

    if (error) {
      return {
        ok: false,
        error: toSafeErrorMessage(error, "toggleSupplierAvailabilityAction.update"),
      };
    }

    revalidatePath("/supplier/dashboard");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: toSafeErrorMessage(err, "toggleSupplierAvailabilityAction"),
    };
  }
}

const ALLOWED_SUPPLIER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  placed: ["accepted"],
  accepted: ["out_for_delivery"],
  out_for_delivery: ["delivered"],
  delivered: [],
  cancelled: [],
};

/**
 * Updates the status of an incoming order owned by the authenticated supplier.
 */
export async function updateSupplierOrderStatusAction(
  orderId: string,
  nextStatus: OrderStatus
): Promise<ActionResult> {
  const parsed = orderStatusUpdateSchema.safeParse({ orderId, status: nextStatus });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid status update" };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { ok: false, error: "Authentication required." };
    }

    const { data: supplier, error: supplierError } = await supabase
      .from("suppliers")
      .select("id")
      .eq("owner_id", user.id)
      .maybeSingle();

    if (supplierError) {
      return {
        ok: false,
        error: toSafeErrorMessage(supplierError, "updateSupplierOrderStatusAction.supplier"),
      };
    }

    if (!supplier) {
      return { ok: false, error: "Plant profile not found." };
    }

    const { data: order, error: orderFetchError } = await supabase
      .from("orders")
      .select("id, status")
      .eq("id", parsed.data.orderId)
      .eq("supplier_id", supplier.id)
      .maybeSingle();

    if (orderFetchError) {
      return {
        ok: false,
        error: toSafeErrorMessage(orderFetchError, "updateSupplierOrderStatusAction.fetchOrder"),
      };
    }

    if (!order) {
      return { ok: false, error: "Order not found for your plant." };
    }

    const allowedNext = ALLOWED_SUPPLIER_TRANSITIONS[order.status] ?? [];
    if (!allowedNext.includes(parsed.data.status)) {
      return { ok: false, error: "Invalid order status transition." };
    }

    const { error } = await supabase
      .from("orders")
      .update({ status: parsed.data.status })
      .eq("id", order.id)
      .eq("supplier_id", supplier.id);

    if (error) {
      return {
        ok: false,
        error: toSafeErrorMessage(error, "updateSupplierOrderStatusAction.update"),
      };
    }

    revalidatePath("/supplier/dashboard");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: toSafeErrorMessage(err, "updateSupplierOrderStatusAction"),
    };
  }
}
