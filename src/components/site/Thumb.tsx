import Image from "next/image";

/** Small camera still for lists. Square corners, like every camera frame in the app. */
export function Thumb({ src, alt, w = 64 }: { src: string; alt: string; w?: number }) {
  return (
    <span className="relative block shrink-0 overflow-hidden bg-night" style={{ width: w, height: Math.round((w * 9) / 16) }}>
      <Image src={src} alt={alt} fill sizes={`${w}px`} className="object-cover" />
    </span>
  );
}
