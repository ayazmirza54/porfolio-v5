import "./dither-wave.css";

const WAVE = "M-200 -60H1480V250C1380 215 1150 200 1040 250C960 290 940 330 860 350C700 395 560 400 420 360C280 320 120 300 -200 340Z";
const FOAM = "M-200 -60H1480V282C1380 247 1150 232 1040 282C960 322 940 362 860 382C700 427 560 432 420 392C280 352 120 332 -200 372Z";
const SOLID = "M-200 -60H1480V140C1380 105 1150 90 1040 140C960 180 940 220 860 240C700 285 560 290 420 250C280 210 120 190 -200 230Z";

// Free "Dither Wave" design from designs.here, plus the homepage's pixel boat
// flipped: rotated 180° to rise from the bottom of a footer, without the boat (as on designs.here)
export default function DitherWave({ flipped = false }: { flipped?: boolean }) {
  return (
    <div className={flipped ? "dh-wave dh-wave--flipped" : "dh-wave"}>
      <svg className="dh-wave-art" viewBox="0 0 1280 620" preserveAspectRatio="xMidYMin slice" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="dhw-sea" x1="0" y1="0" x2="0" y2="600" gradientUnits="userSpaceOnUse">
            <stop className="dh-wave-deep" offset="0" />
            <stop className="dh-wave-mid" offset=".55" />
            <stop className="dh-wave-pale" offset="1" />
          </linearGradient>
          <pattern id="dhw-dots" width="5" height="5" patternUnits="userSpaceOnUse">
            <rect width="3.6" height="3.6" fill="#fff" />
          </pattern>
          <filter id="dhw-dither" x="-10%" y="-20%" width="120%" height="160%" colorInterpolationFilters="sRGB">
            <feGaussianBlur in="SourceAlpha" stdDeviation="30" result="blur" />
            <feTurbulence type="fractalNoise" baseFrequency="0.21" numOctaves="1" seed="11" result="noise" />
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.7 0 0 0 -0.35" result="grain" />
            <feComposite in="blur" in2="grain" operator="arithmetic" k1="0" k2="1" k3="1" k4="-1" result="sum" />
            <feComponentTransfer in="sum">
              <feFuncA type="linear" slope="60" intercept="0" />
            </feComponentTransfer>
          </filter>
          <filter id="dhw-soft" x="-10%" y="-20%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
          <mask id="dhw-grid" maskUnits="userSpaceOnUse" x="0" y="0" width="1280" height="520">
            <rect width="1280" height="520" fill="url(#dhw-dots)" />
          </mask>
          <mask id="dhw-sea-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1280" height="520" style={{ maskType: "alpha" }}>
            <g mask="url(#dhw-grid)">
              <path filter="url(#dhw-dither)" fill="#fff" d={WAVE} />
            </g>
          </mask>
          <mask id="dhw-foam-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1280" height="520" style={{ maskType: "alpha" }}>
            <g mask="url(#dhw-grid)">
              <path filter="url(#dhw-dither)" fill="#fff" d={FOAM} />
            </g>
          </mask>
        </defs>
        <rect className="dh-wave-top" width="1280" height="200" />
        <g transform="translate(0 100)">
          <rect className="dh-wave-foam dh-wave-tide dh-wave-tide--slow" width="1280" height="520" mask="url(#dhw-foam-mask)" />
          <rect className="dh-wave-tide" width="1280" height="520" fill="url(#dhw-sea)" mask="url(#dhw-sea-mask)" />
          <path className="dh-wave-tide" filter="url(#dhw-soft)" fill="url(#dhw-sea)" d={SOLID} />
        </g>
        {/* Pixel boat sailing the wave crest (shifted -70 because this wave sits at y=100, the homepage's at 170) */}
        {!flipped && (
          <g transform="translate(0 -70)">
            <g>
              <animateMotion dur="32s" begin="-19s" repeatCount="indefinite" rotate="auto" path="M-200 462C120 422 280 442 420 482C560 522 700 517 860 472C940 452 960 412 1040 372C1150 322 1380 337 1480 372" />
              <g transform="translate(-24 -39) scale(3)" shapeRendering="crispEdges">
                <g fill="#fff">
                  {[[8,2,1],[8,3,2],[8,4,3],[8,5,4],[8,6,5],[8,7,5],[8,8,6]].map(([x,y,w]) => <rect key={y} x={x} y={y} width={w} height={1} />)}
                </g>
                <g fill="#cfdcff">
                  {[[6,4,1],[5,5,2],[4,6,3],[3,7,4],[2,8,5]].map(([x,y,w]) => <rect key={y} x={x} y={y} width={w} height={1} />)}
                </g>
                <g fill="#cfdcff">
                  <rect x={8} y={0} width={2} height={1} />
                  <rect x={7} y={0} width={1} height={10} />
                  <rect x={1} y={10} width={14} height={1} />
                  <rect x={2} y={11} width={12} height={1} />
                  <rect x={3} y={12} width={10} height={1} />
                </g>
              </g>
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}