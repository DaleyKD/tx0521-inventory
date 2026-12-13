import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Loading } from "@/components/Loading";
import { signOutAction } from "@/lib/auth-actions";
import { currentMember, signedInEmail } from "@/lib/session";
import { SignInForm } from "./SignInForm";

export default function Page() {
  return (
    <div className="border-t-[3px] border-red">
    <main className="mx-auto max-w-sm space-y-5 px-4 py-12">
      <h1 className="flex flex-col items-center gap-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Trail Life Troop TX-0521" width={388} height={120} className="h-20 w-auto" />
        <span className="text-base tracking-wider uppercase">Inventory</span>
      </h1>
      <Suspense fallback={<Loading />}>
        <SignIn />
      </Suspense>
    </main>
    </div>
  );
}

async function SignIn() {
  if (await currentMember()) redirect("/");
  const email = await signedInEmail();
  if (!email) return <SignInForm />;
  return (
    <div className="card space-y-3 p-4 text-sm">
      <p>You are signed in as <strong className="break-all">{email}</strong>, but that email does not have access. Ask a troop admin to add it.</p>
      <form action={signOutAction}>
        <button className="button">Sign Out</button>
      </form>
    </div>
  );
}
