import Link from "next/link";
export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-navy px-6 text-center text-white">
      <div>
        <p className="eyebrow text-champagne">404</p>
        <h1 className="h-display mt-3">Page not found</h1>
        <p className="mt-4 text-white/70">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <Link href="/" className="btn btn-gold mt-8">Back to Home</Link>
      </div>
    </main>
  );
}
