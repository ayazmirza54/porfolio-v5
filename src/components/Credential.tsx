import { useState, type PointerEvent } from "react";
import { ArrowUpRight, Rotate3D } from "lucide-react";
import type { credentials } from "../constants";
import "./credential.css";

type Certificate = (typeof credentials)[number];

// Only the nested turntable flips. Pointer tilt stays relative to the fixed stage.
function tilt(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return;
  const stage = event.currentTarget;
  const { left, top, width, height } = stage.getBoundingClientRect();
  const x = (event.clientX - left) / width - 0.5;
  const y = (event.clientY - top) / height - 0.5;
  stage.style.setProperty("--tilt", "rotateX(" + -y * 32 + "deg) rotateY(" + x * 44 + "deg)");
}

export default function Credential({ cert }: { cert: Certificate }) {
  const [flipped, setFlipped] = useState(false);
  const action = flipped ? "Show badge" : "Flip badge";
  return (
    <article className="credential">
      <div
        className={"badge-stage " + cert.shape}
        onPointerMove={tilt}
        onPointerLeave={(event) => event.currentTarget.style.removeProperty("--tilt")}
        onPointerCancel={(event) => event.currentTarget.style.removeProperty("--tilt")}
      >
        <div className="badge-tilt">
          <div className={"badge-solid" + (flipped ? " flipped" : "")}>
            {Array.from({ length: 9 }, (_, i) => (
              <i key={i} aria-hidden="true" style={{ transform: "translateZ(" + (i - 4) + "px)" }} />
            ))}
            <div className="badge-face" aria-hidden={flipped}>
              <img
                src={cert.image}
                alt={cert.name + " badge"}
                width="180"
                height="180"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="badge-back" aria-hidden={!flipped}>
              <strong>Skills</strong>
              {cert.skills.map((skill) => (
                <div key={skill}>{skill}</div>
              ))}
            </div>
          </div>
        </div>
        <button
          type="button"
          className="interactive badge-control"
          data-sfx="flip"
          aria-label={action + " for " + cert.name}
          onClick={() => setFlipped(!flipped)}
        >
          <Rotate3D size={16} aria-hidden="true" /> {action}
        </button>
        <div className="sr" role="status">
          {flipped ? cert.skills.join(", ") : ""}
        </div>
      </div>
      <div className="credential-info">
        <p>{cert.level}</p>
        <h3>{cert.name}</h3>
        <p className="small">
          {cert.issued} – {cert.expires}
        </p>
        <a
          href={"https://www.credly.com/badges/" + cert.id + "/public_url"}
          aria-label={"Verify on Credly — " + cert.name}
        >
          Verify on Credly <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
