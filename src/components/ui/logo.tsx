import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" aria-label="dna home" className="text-[26px] font-bold tracking-tight text-accent">
      dna.
    </Link>
  );
}
