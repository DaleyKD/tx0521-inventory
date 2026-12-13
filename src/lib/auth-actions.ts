"use server";

import { redirect } from "next/navigation";
import { emailCode, neonAuth } from "./auth";

export type SignInState = { step: "email" | "code"; email: string; error?: string };

export async function signInAction(state: SignInState, form: FormData): Promise<SignInState> {
  if (form.get("intent") === "restart") return { step: "email", email: state.email };
  const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 254);
  if (!email.includes("@")) return { step: "email", email, error: "Enter your email address." };

  if (form.get("intent") === "send") {
    // Public sign-up is off, so an unknown address gets the same answer but no email.
    const { error } = await emailCode().send(email);
    if (error) return { step: "email", email, error: "Could not send a code. Wait a minute and try again." };
    return { step: "code", email };
  }

  const otp = String(form.get("code") ?? "").replace(/\D/g, "").slice(0, 10);
  const { error } = await emailCode().verify(email, otp);
  if (error) return { step: "code", email, error: "That code did not work. Check it, or get a new one." };
  redirect("/");
}

export async function signOutAction() {
  await neonAuth().signOut();
  redirect("/sign-in");
}
