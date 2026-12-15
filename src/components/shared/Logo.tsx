import Image from "next/image";
import Link from "next/link";

/** Text-based brand mark. Replace with the official logo by uploading one in Admin → Website Settings. */
export function Logo({ logoUrl, name = "Mortgage Connect Canada", className = "" }: { logoUrl?: string; name?: string; className?: string }) {
  return (
    <Link href="/" className={`group inline-flex items-center ${className}`} aria-label={`${name} — home`}>
      {logoUrl ? (
        <Image src={logoUrl} alt={name} width={220} height={64} className="h-12 w-auto object-contain" priority />
      ) : (
        <span className="flex flex-col items-center leading-none">
          <svg viewBox="0 0 64 26" className="mb-0.5 h-6 w-14" aria-hidden="true">
            <defs>
              <linearGradient id="lg" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stopColor="#FCE7AD" />
                <stop offset=".5" stopColor="#D9B25D" />
                <stop offset="1" stopColor="#B48332" />
              </linearGradient>
            </defs>
            <path d="M6 24 32 3l26 21" fill="none" stroke="url(#lg)" strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M44 9V4h5v9" fill="none" stroke="url(#lg)" strokeWidth="2" />
            <rect x="28" y="13" width="3.4" height="3.4" fill="url(#lg)" />
            <rect x="32.6" y="13" width="3.4" height="3.4" fill="url(#lg)" />
            <rect x="28" y="17.6" width="3.4" height="3.4" fill="url(#lg)" />
            <rect x="32.6" y="17.6" width="3.4" height="3.4" fill="url(#lg)" />
          </svg>
          <span className="font-serif text-[1.28rem] tracking-[0.02em] text-white sm:text-[1.42rem]">MORTGAGE CONNECT</span>
          <span className="mt-1 flex items-center gap-2 text-[0.62rem] tracking-[0.5em] text-champagne">
            <MapleLeaf className="h-2.5 w-2.5 text-[#E3262E]" /> CANADA <MapleLeaf className="h-2.5 w-2.5 text-[#E3262E]" />
          </span>
        </span>
      )}
    </Link>
  );
}

export function MapleLeaf({ className = "h-2.5 w-2.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12 1.5 13.8 5l2-1-.6 5 3.3-2.2.7 2.1 3-.6-1.1 3.4 1.3.7-5 4.1.5 1.7-4.9-.7.1 5h-1.4l.1-5-4.9.7.5-1.7-5-4.1 1.3-.7L2.6 8.3l3 .6.7-2.1L9.6 9l-.6-5 2 1z" />
    </svg>
  );
}
