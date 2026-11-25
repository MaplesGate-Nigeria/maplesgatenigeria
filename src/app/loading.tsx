// Route-level loader (page-to-page navigation, and the streamed shell on a reload): the charging sun, in place.
// Full screen height, so the footer (and its skyline) stays below the fold until the page arrives.
import { ChargingSun } from "@/components/site/ChargingSun";

export default function Loading() {
  return (
    <div role="status" className="flex min-h-svh flex-col items-center justify-center gap-4 bg-paper">
      <ChargingSun clay rays={false} ripples className="size-20 overflow-visible" title="Loading" />
      <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-navy-600">Powering up</p>
    </div>
  );
}
