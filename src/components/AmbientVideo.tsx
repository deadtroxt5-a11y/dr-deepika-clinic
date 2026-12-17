import Image from "next/image";

/** Full-viewport ambient background video behind the page.
 *  Uses mix-blend-multiply over the #F7F5F0 alabaster base at ~50-50 balance
 *  so the video blends richly into the warm foreground palette without washing
 *  out typography. Switches to static poster under prefers-reduced-motion. */
export default function AmbientVideo() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F7F5F0]">
      <Image
        src="/images/hero-poster.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="hidden object-cover opacity-55 mix-blend-multiply motion-reduce:block"
      />
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        poster="/images/hero-poster.jpg"
        className="ambient-video h-full w-full object-cover opacity-55 mix-blend-multiply motion-reduce:hidden"
      >
        <source src="/videos/hero.mp4" type="video/mp4" />
      </video>
      {/* Subtle 50-50 alabaster multiply wash to keep ink crisp everywhere */}
      <div className="absolute inset-0 bg-[#F7F5F0]/35 mix-blend-multiply" />
    </div>
  );
}
