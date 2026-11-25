import { readFile } from "node:fs/promises";
import path from "node:path";
import type { DnaHelix } from "@/features/helix/from-dna";
import { stillFrame } from "@/features/helix/still";

const INK = "#fafafa";
const MUTED = "#a1a1aa";
const CANVAS = "#09090b";
const HELIX = { width: 430, height: 540 };
const FONTS_DIR = path.join(process.cwd(), "src/assets/fonts");

export interface ProfileCardData {
  name: string;
  username: string;
  archetypes: string[];
  skills: number;
  reposAnalysed: number;
  helix: DnaHelix;
}

export async function cardFonts() {
  const [regular, semibold, mono] = await Promise.all(
    ["Geist-Regular.ttf", "Geist-SemiBold.ttf", "GeistMono-Regular.ttf"].map((file) => readFile(path.join(FONTS_DIR, file))),
  );
  return [
    { name: "Geist", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Geist", data: semibold, weight: 600 as const, style: "normal" as const },
    { name: "Geist Mono", data: mono, weight: 400 as const, style: "normal" as const },
  ];
}

function helixImage(helix: DnaHelix) {
  const { dots, bases } = stillFrame(helix.seed, helix.bases, HELIX, helix.human);
  const circles = dots
    .map((dot) => `<circle cx="${dot.x.toFixed(1)}" cy="${dot.y.toFixed(1)}" r="${(dot.radius * 1.3).toFixed(2)}" fill="${INK}" fill-opacity="${dot.alpha.toFixed(3)}"/>`)
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${HELIX.width}" height="${HELIX.height}">${circles}</svg>`;
  return { src: `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`, bases };
}

export function ProfileCard({ data, width, height }: { data: ProfileCardData; width: number; height: number }) {
  const helix = helixImage(data.helix);
  const helixTop = (height - HELIX.height) / 2;

  return (
    <div style={{ width, height, display: "flex", position: "relative", background: CANVAS, color: INK, fontFamily: "Geist" }}>
      <div
        style={{
          position: "absolute",
          left: 72,
          top: 64,
          bottom: 64,
          width: 640,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ fontFamily: "Geist Mono", fontSize: 28 }}>dna.</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Geist Mono", fontSize: 22, color: MUTED }}>{`$ dna install ${data.username}`}</div>
          <div style={{ marginTop: 18, fontSize: 76, fontWeight: 600, letterSpacing: -2.3, lineHeight: 1.02 }}>{data.name}</div>
          <div style={{ marginTop: 10, fontFamily: "Geist Mono", fontSize: 24, color: MUTED }}>{`@${data.username}`}</div>
          <div style={{ marginTop: 34, fontSize: 32 }}>{data.archetypes.join(" · ")}</div>
          <div style={{ marginTop: 12, fontFamily: "Geist Mono", fontSize: 20, color: MUTED }}>
            {`${data.skills} agent skills · ${data.reposAnalysed} public repos read`}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", width: 1056, fontSize: 22, color: MUTED }}>
          <span>Every developer is a skill.</span>
          <span style={{ fontFamily: "Geist Mono", color: INK }}>{`dna.vicent.io/@${data.username}`}</span>
        </div>
      </div>
      <div style={{ position: "absolute", right: 72, top: helixTop, width: HELIX.width, height: HELIX.height, display: "flex" }}>
        <img src={helix.src} width={HELIX.width} height={HELIX.height} alt="" />
        {helix.bases.map((base, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: base.x - base.size,
              top: base.y - base.size,
              width: base.size * 2,
              height: base.size * 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "Geist Mono",
              fontSize: base.size * 1.5,
              color: INK,
              opacity: base.alpha,
            }}
          >
            {base.glyph}
          </div>
        ))}
      </div>
    </div>
  );
}
