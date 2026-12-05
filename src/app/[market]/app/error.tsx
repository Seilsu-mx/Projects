"use client";

import Link from "@/components/routing/link";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-full border border-line bg-mist"><AlertTriangle className="size-5" /></span>
      <h1 className="mt-6 text-[24px] font-semibold tracking-[-0.03em]">Something went wrong</h1>
      <p className="mt-2 text-[15px] text-slate">Your saved information is safe. Try again, and if it keeps happening, contact your case team with the reference below.</p>
      {error.digest && <p className="mt-4 font-mono text-[12px] text-slate">Reference: {error.digest}</p>}
      <div className="mt-8 flex justify-center gap-2">
        <Button variant="secondary" asChild><Link href="/app">Go to dashboard</Link></Button>
        <Button onClick={reset}>Try again</Button>
      </div>
    </div>
  );
}
