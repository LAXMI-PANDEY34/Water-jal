"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { toSafeErrorMessage } from "@/lib/errors";
import { createOrderSchema, createReviewSchema } from "@/lib/validators";

export interface CustomerActionResult {
  ok: boolean;
  error?: string;
  orderId?: string;
}

/**
 * Places a new 20L water can order for the authenticated customer.
 * Never sends `total_amount` or `status` because both are set by database triggers.
 */
export async function createOrderAction(input: {
  supplierId: string;
  quantity: number;
  deliveryAddress: string;
  slot: "now" | "morning" | "evening";
  paymentMode: "cod" | "upi";
}): Promise<CustomerActionResult> {
  const parsed = createOrderSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check your order details.",
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { ok: false, error: "Please log in to place an order." };
    }

    const { data, error } = await supabase
      .from("orders")
      .insert({
        customer_id: user.id,
        supplier_id: parsed.data.supplierId,
        quantity: parsed.data.quantity,
        delivery_address: parsed.data.deliveryAddress,
        slot: parsed.data.slot,
        payment_mode: parsed.data.paymentMode,
      })
      .select("id")
      .single();

    if (error) {
      return {
        ok: false,
        error: toSafeErrorMessage(error, "createOrderAction.insert"),
      };
    }

    revalidatePath("/orders");
    return { ok: true, orderId: data.id };
  } catch (err) {
    return {
      ok: false,
      error: toSafeErrorMessage(err, "createOrderAction"),
    };
  }
}

/**
 * Cancels a customer's order. Allowed only while status is 'placed'.
 */
export async function cancelOrderAction(orderId: string): Promise<CustomerActionResult> {
  if (!orderId) {
    return { ok: false, error: "Invalid order ID." };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { ok: false, error: "Please log in to cancel this order." };
    }

    const { data: order, error: fetchError } = await supabase
      .from("orders")
      .select("id, status")
      .eq("id", orderId)
      .eq("customer_id", user.id)
      .maybeSingle();

    if (fetchError) {
      return {
        ok: false,
        error: toSafeErrorMessage(fetchError, "cancelOrderAction.fetch"),
      };
    }

    if (!order) {
      return { ok: false, error: "Order not found." };
    }

    if (order.status !== "placed") {
      return { ok: false, error: "Only placed orders can be cancelled." };
    }

    const { error } = await supabase
      .from("orders")
      .update({ status: "cancelled" })
      .eq("id", orderId)
      .eq("customer_id", user.id)
      .eq("status", "placed");

    if (error) {
      return {
        ok: false,
        error: toSafeErrorMessage(error, "cancelOrderAction.update"),
      };
    }

    revalidatePath("/orders");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: toSafeErrorMessage(err, "cancelOrderAction"),
    };
  }
}

/**
 * Submits a customer review (1–5 stars) for a delivered order.
 */
export async function submitReviewAction(input: {
  orderId: string;
  supplierId: string;
  rating: number;
  comment?: string;
}): Promise<CustomerActionResult> {
  const parsed = createReviewSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Please check your rating and comment.",
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { ok: false, error: "Please log in to submit a review." };
    }

    const { error } = await supabase.from("reviews").insert({
      order_id: parsed.data.orderId,
      customer_id: user.id,
      supplier_id: parsed.data.supplierId,
      rating: parsed.data.rating,
      comment: parsed.data.comment || null,
    });

    if (error) {
      return {
        ok: false,
        error: toSafeErrorMessage(error, "submitReviewAction.insert"),
      };
    }

    revalidatePath("/orders");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: toSafeErrorMessage(err, "submitReviewAction"),
    };
  }
}
