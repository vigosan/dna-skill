import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" aria-label="dna home" className="font-mono text-lg font-semibold tracking-tight text-text">
      dna.
    </Link>
  );
}
