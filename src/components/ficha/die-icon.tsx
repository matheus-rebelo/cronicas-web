import type { DieValue } from "@/types/characters";

export function DieIcon({ value, className = "" }: { value: DieValue; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className={className} fill="none">
      <g stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
        {value === "d4" ? <>
          <path d="M24 4 43 40H5L24 4Z" />
          <path d="m24 4 3 36M24 4 19 40M5 40l14-9h13l11 9" />
        </> : null}
        {value === "d6" ? <>
          <path d="m9 12 25-5 7 25-25 8-7-28Z" />
          <path d="m9 12 16 9 16 11M25 21l-9 19M25 21l9-14" />
        </> : null}
        {value === "d8" ? <>
          <path d="m24 4 18 20-18 20L6 24 24 4Z" />
          <path d="m24 4 5 20-5 20M6 24h36M24 4 17 24l7 20" />
        </> : null}
        {value === "d10" ? <>
          <path d="m24 4 15 10 5 20-20 10L4 34l5-20L24 4Z" />
          <path d="m24 4-3 20 3 20M9 14l12 10 18-10M4 34l17-10M44 34 21 24" />
        </> : null}
        {value === "d12" ? <>
          <path d="m24 3 16 9 6 18-11 15H13L2 30l6-18 16-9Z" />
          <path d="m8 12 16 7 16-7M2 30l22-11 22 11M13 45l11-26 11 26M8 12l5 33M40 12l-5 33" />
        </> : null}
      </g>
    </svg>
  );
}
