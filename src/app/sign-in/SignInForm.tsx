"use client";

import { Mail } from "lucide-react";
import { useActionState } from "react";
import { signInAction, type SignInState } from "@/lib/auth-actions";

export function SignInForm() {
  const [state, action, pending] = useActionState<SignInState, FormData>(signInAction, { step: "email", email: "" });

  return (
    <form action={action} className="card space-y-3 p-4">
      {state.step === "email" ? (
        <>
          <label className="label">
            Email
            <input name="email" type="email" required autoComplete="email" defaultValue={state.email} className="mt-1 w-full font-normal" />
          </label>
          <button name="intent" value="send" disabled={pending} className="button w-full">
            <Mail aria-hidden="true" className="size-4" />
            {pending ? "Sending..." : "Email Me a Code"}
          </button>
        </>
      ) : (
        <>
          <p className="text-sm">
            If <strong className="break-all">{state.email}</strong> has access, a code is on its way. Check spam too.
          </p>
          <input type="hidden" name="email" value={state.email} />
          <label className="label">
            Code
            <input name="code" inputMode="numeric" autoComplete="one-time-code" autoFocus className="mt-1 w-full font-normal" />
          </label>
          <button name="intent" value="verify" disabled={pending} className="button w-full">
            {pending ? "Checking..." : "Sign In"}
          </button>
          <button name="intent" value="restart" formNoValidate className="button-quiet w-full">
            Start Over
          </button>
        </>
      )}
      {state.error && <p role="alert" className="text-sm text-red">{state.error}</p>}
    </form>
  );
}
