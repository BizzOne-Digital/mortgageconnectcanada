"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-screen place-items-center bg-navy px-6 text-center text-white">
      <div>
        <h1 className="h-section">Something went wrong</h1>
        <p className="mt-4 text-white/70">Please try again. If the problem continues, call 647-389-1711.</p>
        <button onClick={reset} className="btn btn-gold mt-8">Try again</button>
      </div>
    </main>
  );
}
