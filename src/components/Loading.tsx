import { Compass } from "lucide-react";

/** Shown while a page is being fetched. */
export function Loading() {
  return (
    <div role="status" className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-4">
      <span className="flex size-20 items-center justify-center rounded-full border-[3px] border-tan bg-white shadow-sm">
        <Compass aria-hidden="true" className="size-12 animate-seek text-red motion-reduce:animate-none" strokeWidth={1.75} />
      </span>
      <p className="text-sm font-extrabold tracking-wider text-brown-dark uppercase">Finding the trail...</p>
    </div>
  );
}
