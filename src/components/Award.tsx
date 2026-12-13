import { useState } from "react";
import { Sparkles } from "lucide-react";
import { tilt, untilt } from "../tilt";
import "./award.css";

// Pixel sprites, one character per pixel. Drawn as SVG runs and stacked into a solid with depth.
const trophy = [
  "     kkkkkkkkkkkkkkkkkk",
  "   kkwwwwwwwwwwwwwyyyyykk",
  "  kggwwwyyyyygggggdddrrddk",
  " kgggwwwyyyyygggggdddrrdddk",
  "kgggkwwwyyyyygrgggdddrrkdddk",
  "kggkkwwwyyyyyrrrggdddrrkkddk",
  "kggkkwwwyyyyrrrrrgdddrrkkddk",
  "kgggkkwwyyyyyrrrggdddrrkdddk",
  " kgggkwwyyyyrgggrgddrrkdddk",
  "  kggkkwwyyyyggggdddrkkddk",
  "   kk  kwwyyyggggddrk  kk",
  "        kwyyygggddrk",
  "         kwyyggdrkk",
  "          kkwyggrk",
  "            kygdk",
  "            kygdk",
  "          kkwyggrkk",
  "         kwyyyggddrk",
  "       kkwwyyygggddrkk",
  "      knnnbbbbbbbbbbbbk",
  "      knnnpppppppppbbbk",
  "      knnnpdpdpdpdpbbbk",
  "      knnnpppppppppbbbk",
  "      knnnbbbbbbbbbbbbk",
  "      knnnbbbbbbbbbbbbk",
  "       kkkkkkkkkkkkkkk",
];
const medal = [
  "kuuvvuuk        kqquuqqk",
  " kuuvvuk        kquuqqk",
  "  kuvvuuk      kqquuqk",
  "  kuuvvuk      kquuqqk",
  "   kuuvuuk    kqquqqk",
  "    kuvvuuk  kqquuqk",
  "    kuuvvuk  kquuqqk",
  "     kuvvuukkqquuqk",
  "     kuuvvukkquuqqk",
  "      kuuvuuqquqqk",
  "       kuwyggruqk",
  "        kwyggrkk",
  "        kwyggrkk",
  "      kkyyyyyyggkk",
  "     kyyygggggggggk",
  "    kyyggyyyyyyddggk",
  "    kyggwwyyyyygddgk",
  "   kyygwwwyyyyyggdggk",
  "   kygwwwwyyryygggdgk",
  "  kyygywwyyrrrygggdgdk",
  "  kygyyyrrrrrrrrrggddk",
  "  kygyyyyrrrrrrrgggddk",
  "  kygyyyyyrrrrrggggddk",
  "  kgygyyyrrrgrrrggdddk",
  "   kggyyrrgggggrrgddk",
  "   kggdggggggggggdddk",
  "    kgddggggggggdddk",
  "    kggddggggggddddk",
  "     kgggdddddddddk",
  "      kkgggdddddkk",
  "        kkkkkkkk",
];

const palette: Record<string, string> = {
  k: "#2a1606",
  w: "#fff7c2",
  y: "#ffd54a",
  g: "#f0a81c",
  d: "#b86e0a",
  r: "#7a3f05",
  b: "#4a301e",
  n: "#7a5234",
  p: "#d6e0f0",
  u: "#2e5ed6",
  v: "#77cdff",
  q: "#12286e",
};

type Run = { x: number; y: number; w: number; c: string };

// Merge each row into runs of one colour, or of any colour for the silhouette
function toRuns(rows: string[], silhouette: boolean) {
  const runs: Run[] = [];
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; ) {
      const c = row[x];
      let end = x + 1;
      if (c !== " ") {
        while (end < row.length && row[end] !== " " && (silhouette || row[end] === c)) end++;
        runs.push({ x, y, w: end - x, c });
      }
      x = end;
    }
  });
  return runs;
}

function build(rows: string[]) {
  const box = "0 0 " + Math.max(...rows.map((r) => r.length)) + " " + rows.length;
  const rects = (runs: Run[], colour: (c: string) => string) =>
    runs.map((r) => '<rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="1" fill="' + colour(r.c) + '"/>').join("");
  const svg = (inner: string) =>
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + box + '" shape-rendering="crispEdges">' + inner + "</svg>";
  const solid = toRuns(rows, true);
  return {
    face: svg(rects(toRuns(rows, false), (c) => palette[c])),
    edge: svg(rects(solid, () => "#5c3305")),
    // Silhouette as a CSS mask so the shine only lands on the metal
    mask: 'url("data:image/svg+xml,' + encodeURIComponent(svg(rects(solid, () => "#000"))) + '")',
  };
}

const sprites = { trophy: build(trophy), medal: build(medal) };

export type AwardInfo = { name: string; kind: string; year?: string; sprite: keyof typeof sprites };

export default function Award({ award }: { award: AwardInfo }) {
  const [spins, setSpins] = useState(0);
  const art = sprites[award.sprite];
  return (
    <article className="credential award">
      <div className="award-stage" onPointerMove={tilt} onPointerLeave={untilt} onPointerCancel={untilt}>
        <div className="award-tilt">
          <div className="award-float">
            <div key={spins} className={"award-solid" + (spins ? " spin" : "")}>
              {Array.from({ length: 8 }, (_, i) => (
                <div
                  key={i}
                  className="award-layer"
                  style={{ transform: "translateZ(" + (i - 3.5) + "px)" }}
                  dangerouslySetInnerHTML={{ __html: art.edge }}
                />
              ))}
              <div className="award-layer award-front" dangerouslySetInnerHTML={{ __html: art.face }} />
              <div className="award-layer award-back" dangerouslySetInnerHTML={{ __html: art.face }} />
              <div className="award-layer award-gloss" style={{ maskImage: art.mask, WebkitMaskImage: art.mask }} />
            </div>
          </div>
          {spins > 0 && (
            <div key={"s" + spins} className="sparks" aria-hidden="true">
              {Array.from({ length: 8 }, (_, i) => (
                <i key={i} style={{ rotate: i * 45 + "deg" }} />
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          className="interactive badge-control"
          data-sfx="fanfare"
          aria-label={"Spin the " + award.name + " " + award.sprite}
          onClick={() => setSpins(spins + 1)}
        >
          <Sparkles size={16} aria-hidden="true" /> Spin
        </button>
      </div>
      <div className="credential-info">
        <p>{award.kind}</p>
        <h3>{award.name}</h3>
        {award.year && <p className="small">{award.year}</p>}
      </div>
    </article>
  );
}
