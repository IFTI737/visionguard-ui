import Image from "next/image";
import { VideoOff } from "lucide-react";

/** Small camera still for lists. Square corners, like every camera frame in the app. */
export function Thumb({ src, alt, w = 64 }: { src: string | null; alt: string; w?: number }) {
  return (
    <span className="relative grid shrink-0 place-items-center overflow-hidden bg-[#05080c] text-white/50" style={{ width: w, height: Math.round((w * 9) / 16) }}>
      {src ? <Image src={src} alt={alt} fill sizes={`${w}px`} unoptimized={src.startsWith("http")} className="object-cover" /> : <VideoOff className="size-4" aria-hidden />}
    </span>
  );
}
