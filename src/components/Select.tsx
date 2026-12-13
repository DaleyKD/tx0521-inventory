import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";

/**
 * Every dropdown in the app. Browsers draw their own arrow too close to the edge
 * and padding cannot move it, so it is hidden and replaced with one we position.
 */
export function Select({
  className = "",
  wrapperClassName = "",
  ...props
}: ComponentProps<"select"> & { wrapperClassName?: string }) {
  return (
    <span className={`relative block ${wrapperClassName}`}>
      <select {...props} className={`min-h-11 w-full appearance-none pr-10 font-normal ${className}`} />
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-brown-dark"
      />
    </span>
  );
}
