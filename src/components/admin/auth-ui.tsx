// Shared pieces for the staff sign-in steps (/login, /forgot-password, /update-password, /mfa/*, /suspended).
// Card style (owner direction, 2026-12-02, an override of the no-glassmorphism rule for these staff-only pages):
// a glass / clay / neumorphism hybrid. Frosted white glass over the photo backdrop, clay-soft 28px corners with a lit
// top edge and a shaded inner base, and neumorphic paired shadows; fields are pressed-in wells, buttons are raised.
// The glass is 66% white with a brightened, saturated backdrop blur, so it takes on the scene's colour (no hard edge
// against the mosaic) while every text pairing keeps AA contrast. Links on the glass are navy, not red, for contrast.
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { IconArrow } from "@/components/ui/icons";

export const fieldLabel = "block text-[14px] font-semibold text-navy-900";
export const fieldHint = "mt-1.5 text-[13px] leading-snug text-navy-700";
export const fieldInput =
  "mt-2 block w-full rounded-[14px] border border-white/70 bg-paper/85 px-4 py-3 text-[16px] text-ink placeholder:text-navy-500 shadow-[inset_3px_3px_7px_rgb(9_35_87/0.13),inset_-3px_-3px_7px_rgb(255_255_255/0.95)] transition-shadow focus:border-navy-900/40 focus:outline-none focus:ring-2 focus:ring-navy-900/20 user-invalid:border-signal-ink";
export const primaryButton =
  "w-full rounded-[16px] bg-signal px-6 py-4 text-[19px] font-bold leading-none text-white shadow-[inset_0_2px_0_rgb(255_255_255/0.35),inset_0_-5px_12px_rgb(122_13_13/0.35),0_14px_26px_-10px_rgb(212_32_32/0.7)] transition-[background-color,box-shadow,transform] hover:bg-signal-hover active:translate-y-px active:shadow-[inset_0_3px_8px_rgb(122_13_13/0.45)] disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";
export const softButton =
  "flex w-full items-center justify-center gap-3 rounded-[16px] border border-white/80 bg-white/90 px-6 py-3.5 text-[16px] font-semibold text-navy-900 shadow-[inset_0_2px_0_rgb(255_255_255/1),inset_0_-4px_10px_rgb(9_35_87/0.08),6px_8px_18px_-6px_rgb(6_24_56/0.35)] transition-[box-shadow,transform] hover:shadow-[inset_0_2px_0_rgb(255_255_255/1),inset_0_-4px_10px_rgb(9_35_87/0.08),8px_12px_24px_-8px_rgb(6_24_56/0.45)] active:translate-y-px disabled:cursor-wait disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

export function AuthCard({ title, lede, children, back = true }: { title: string; lede?: ReactNode; children: ReactNode; back?: boolean }) {
  return (
    <div className="w-full max-w-[460px]">
      <div className="rounded-[28px] border border-white/55 bg-white/66 p-8 backdrop-blur-[16px] md:backdrop-blur-[28px] backdrop-brightness-125 backdrop-saturate-150 shadow-[inset_0_2px_1px_rgb(255_255_255/0.95),inset_0_-14px_30px_rgb(9_35_87/0.09),-12px_-12px_32px_rgb(255_255_255/0.08),24px_30px_60px_-12px_rgb(6_24_56/0.6)] md:p-10">
        <div className="flex items-center gap-3">
          <span className="grid size-14 place-items-center rounded-full bg-paper shadow-[inset_0_2px_1px_rgb(255_255_255/1),inset_0_-5px_10px_rgb(9_35_87/0.12),5px_7px_14px_-4px_rgb(6_24_56/0.35)]">
            <Image src="/brand/mark.png" alt="" width={48} height={48} className="h-auto w-8" priority />
          </span>
          <div className="leading-tight">
            <p className="text-[17px] font-black text-navy-900">Maplesgate</p>
            <p className="font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-navy-700">Admin</p>
          </div>
        </div>
        <h1 className="mt-8 text-[30px] font-black leading-tight text-ink">
          {title}
          <span className="text-signal">.</span>
        </h1>
        {lede && <p className="mt-2 text-[15px] leading-relaxed text-navy-800">{lede}</p>}
        <div className="mt-8">{children}</div>
      </div>
      {back && (
        <Link
          href="/"
          className="group mt-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-navy-950/45 px-4 py-2 text-[14px] font-medium text-white backdrop-blur-md hover:bg-navy-950/65"
        >
          <IconArrow className="size-4 rotate-180 transition-transform group-hover:-translate-x-1 motion-reduce:transition-none" />
          Back to the website
        </Link>
      )}
    </div>
  );
}

export function Notice({ tone = "info", title, children }: { tone?: "info" | "error"; title?: string; children?: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`mb-6 rounded-[14px] border-l-[3px] bg-white/85 p-4 shadow-[inset_0_1px_0_rgb(255_255_255/1),0_6px_14px_-8px_rgb(6_24_56/0.3)] ${tone === "error" ? "border-signal-ink" : "border-navy-900"}`}
    >
      {title && <p className="text-[15px] font-bold text-navy-900">{title}</p>}
      {children && <div className={`text-[14px] leading-relaxed ${tone === "error" ? "text-signal-ink" : "text-navy-800"} ${title ? "mt-1" : ""}`}>{children}</div>}
    </div>
  );
}
