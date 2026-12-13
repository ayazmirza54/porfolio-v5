import { Fragment, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  BadgeCheck,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Copy,
  Download,
  FolderGit2,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
  Volume2,
  VolumeX,
} from "lucide-react";
import { FaGithub, FaLinkedinIn, FaDev, FaXTwitter } from "react-icons/fa6";
import TechStack from "./components/TechStack";
import Credential from "./components/Credential";
import Award, { type AwardInfo } from "./components/Award";
import Projects from "./components/Projects";
import {
  profile,
  nav,
  experience,
  automations,
  annualHours,
  credentials,
  allProjects,
  BLOGS,
} from "./constants";
import { isEnabled, setEnabled, sfx, subscribe, unlock } from "./sfx";
import { wireInteractions } from "./interactions";
import { isPlaying, setPlaying, subscribe as subscribeMusic } from "./music";

// Server snapshot is "on" so the prerendered markup matches hydration
function SoundToggle() {
  const on = useSyncExternalStore(subscribe, isEnabled, () => true);
  return (
    <button
      type="button"
      className="sound interactive"
      data-sfx="none"
      aria-pressed={on}
      aria-label="Sound effects"
      title={on ? "Mute sound effects" : "Turn on sound effects"}
      onClick={() => {
        setEnabled(!on);
        if (!on) {
          unlock();
          sfx.coin();
        }
      }}
    >
      {on ? <Volume2 size={19} aria-hidden="true" /> : <VolumeX size={19} aria-hidden="true" />}
    </button>
  );
}

// Lofi music is off until a visitor asks for it; the equaliser dances while it plays
function MusicToggle() {
  const on = useSyncExternalStore(subscribeMusic, isPlaying, () => false);
  return (
    <button
      type="button"
      className="sound interactive"
      data-sfx="none"
      aria-pressed={on}
      aria-label="Lofi music"
      title={on ? "Pause lofi music" : "Play lofi music"}
      onClick={() => setPlaying(!on)}
    >
      <span className={on ? "bars on" : "bars"} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
    </button>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const button = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
    function update() {
      const current = sections.filter((el) => el.getBoundingClientRect().top <= 115).at(-1);
      setActive(current?.id ?? "");
    }
    function dismiss(event: Event) {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);
  return (
    <header
      ref={header}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          button.current?.focus();
        }
      }}
    >
      <div className="wrap bar">
        <a className="logo" href="#hero" aria-label="AM. Ayaz Mirza, home" onClick={() => setOpen(false)}>
          AM<span>.</span>
        </a>
        <button
          className="toggle interactive"
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="main-nav"
          ref={button}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="main-nav" className={open ? "open" : ""} aria-label="Main">
          {nav.map(([id, label]) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={active === id ? "location" : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="end">
          <MusicToggle />
          <SoundToggle />
          <a className="talk" href="#contact" onClick={() => setOpen(false)}>
            Let’s talk <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
    </header>
  );
}

function Socials() {
  return (
    <div className="social">
      <a href={profile.github} aria-label="GitHub">
        <FaGithub />
      </a>
      <a href={profile.linkedin} aria-label="LinkedIn">
        <FaLinkedinIn />
      </a>
      <a href="https://x.com/ayazmirza54" aria-label="X">
        <FaXTwitter />
      </a>
      <a href="https://dev.to/ayazmirza54" aria-label="DEV Community">
        <FaDev />
      </a>
    </div>
  );
}
function Resume() {
  return (
    <a className="btn" download="Ayaz_Mirza_Resume.pdf" href={profile.resume}>
      <Download size={18} /> Résumé
    </a>
  );
}

const stats = [
  { icon: CalendarDays, value: "7+", label: "Years in engineering", href: "#work-experience" },
  { icon: FolderGit2, value: allProjects.length, label: "Projects", href: "#projects" },
  { icon: Clock3, value: "~" + annualHours, label: "Est. hours saved yearly", href: "#impact" },
  {
    icon: BadgeCheck,
    value: credentials.length,
    label: "Google Cloud credentials",
    href: "#achievements",
  },
];
// Letters drop in one by one; hovering or tapping one plays a note, so a sweep plays a tune
function Name() {
  let i = 0;
  return (
    <h1 aria-label={profile.name}>
      {profile.name.split(" ").map((word, w) => (
        <Fragment key={word}>
          {w > 0 && " "}
          <span className="word" aria-hidden="true">
            {[...word].map((char) => {
              const n = i++;
              return (
                <span key={n} data-note={n} style={{ "--i": n } as CSSProperties}>
                  {char}
                </span>
              );
            })}
          </span>
        </Fragment>
      ))}
    </h1>
  );
}

// Characters in the scene. Each greets once, then says its next line on every click.
function Character({
  name,
  label,
  lines,
  greetAt,
  children,
}: {
  name: string;
  label: string;
  lines: string[];
  greetAt: number;
  children: ReactNode;
}) {
  const [talk, setTalk] = useState<{ i: number; n: number } | null>(null);
  const next = useRef(1);
  useEffect(() => {
    const timer = setTimeout(() => setTalk((t) => t ?? { i: 0, n: 0 }), greetAt);
    return () => clearTimeout(timer);
  }, [greetAt]);
  useEffect(() => {
    if (!talk) return;
    const timer = setTimeout(() => setTalk(null), 4500);
    return () => clearTimeout(timer);
  }, [talk]);
  return (
    <div className={"character " + name}>
      {talk && (
        <span key={talk.n} className="bubble" aria-hidden="true">
          {lines[talk.i]}
        </span>
      )}
      <button
        type="button"
        data-sfx="none"
        aria-label={label}
        onClick={() => {
          const i = next.current++ % lines.length;
          setTalk({ i, n: next.current });
          sfx.talk(lines[i]);
        }}
      >
        {/* Remounting on each line replays the hop */}
        <span key={talk?.n ?? 0} className="art">
          {children}
        </span>
      </button>
      <span className="sr" role="status">
        {talk ? lines[talk.i] : ""}
      </span>
    </div>
  );
}

const ayazLines = [
  "Hey, I’m Ayaz! Click me again.",
  "Pipelines are green. Chai time.",
  "SELECT * FROM ideas WHERE fun = 1;",
  "Pengu handles the code reviews.",
  "I blog on DEV, Medium and Hashnode. Come say hi!",
  "Psst… the résumé button works.",
  "Building something with data? Let’s talk.",
];
const penguLines = [
  "I’m Pengu, Ayaz’s AI agent pet. I run Codex and Claude for him.",
  "> codex: fixing that flaky test…",
  "> claude: reviewing the PR. Looks good!",
  "Codex writes it, Claude reviews it, I take the credit.",
  "Agents are busy. Ayaz is on a chai break.",
];

function Cast() {
  return (
    <div className="cast">
      <Character
        name="pengu"
        label="Pengu, Ayaz’s AI agent pet who runs Codex and Claude. Click to hear him"
        lines={penguLines}
        greetAt={6500}
      >
        <span className="pengu-body">
          <img src="/pengu.png" alt="" width="70" height="59" />
          <i className="eye" />
          <i className="eye" />
        </span>
        <img className="pengu-laptop" src="/pengu-laptop.png" alt="" width="70" height="59" />
        <i className="cursor" />
      </Character>
      <Character name="ayaz" label="Pixel-art Ayaz. Click to hear what he says" lines={ayazLines} greetAt={1600}>
        <img src="/ayaz.png" alt="" width="50" height="117" />
      </Character>
    </div>
  );
}

// Shooting stars: start position (% of the scene), delay into the 9s cycle, travel distance
const meteors = [
  [80, 4, 0.6, 420],
  [95, 12, 3.4, 360],
  [56, 3, 5.9, 300],
  [90, 0, 7.8, 460],
];
function Hero() {
  return (
    <>
      <section id="hero" aria-label="Introduction">
        <div className="scene" aria-hidden="true">
          <i />
          <i />
          <i />
          {meteors.map(([x, y, delay, length]) => (
            <b
              key={delay}
              className="meteor"
              style={{ "--x": x + "%", "--y": y + "%", "--delay": delay + "s", "--len": length + "px" } as CSSProperties}
            />
          ))}
        </div>
        <Cast />
        <div className="wrap intro">
          <div className="hello">
            <span aria-hidden="true">&gt;_</span> Hello, I’m
          </div>
          <Name />
          <p className="role">
            Data Engineer
            <span aria-hidden="true" />
          </p>
          <p className="lead">
            Senior Consultant at <strong>Wipro</strong>. I build data pipelines for banking and telecom
            clients, and AI-powered tools on the side.
          </p>
          <div className="ctas">
            <a className="btn primary" href="#projects">
              View projects <ArrowDown size={18} />
            </a>
            <Resume />
          </div>
          <div className="meta">
            <Socials />
            <span>
              <MapPin size={16} /> {profile.location}
            </span>
          </div>
        </div>
      </section>
      <div className="stats wrap">
        {stats.map(({ icon: Icon, value, label, href }) => (
          <a key={label} href={href}>
            <Icon aria-hidden />
            <div>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          </a>
        ))}
      </div>
    </>
  );
}

function About() {
  return (
    <section id="about" className="wrap block split">
      <div>
        <h2>About me</h2>
        <p>
          I’m a data engineer from Lucknow, India. I’ve spent seven years at Wipro building Ab Initio
          pipelines, first for a telecom provider and now on AWS for a UK bank.
        </p>
        <p>
          Outside client work, I build things to learn: AI web apps, developer tools and games, mostly with
          Python, React and Google Cloud. I write about what I figure out on DEV, Medium and Hashnode, and
          I’d like to spend more of my time mentoring engineers who are just starting out.
        </p>
      </div>
      <TechStack />
    </section>
  );
}

function Impact() {
  return (
    <section id="impact" className="wrap block split">
      <div>
        <h2>Engineering impact</h2>
        <div className="total">~{annualHours} hours</div>
        <p>Estimated team time saved each year across {automations.length} automations.</p>
        <p className="small">
          I multiplied the minutes per manual task by its monthly frequency and then by 12. Expand each
          task to see the assumptions.
        </p>
      </div>
      <div>
        {automations.map((task) => (
          <details key={task.name}>
            <summary>
              <span>{task.name}</span>
              <b>{task.hours} h/yr</b>
              <ChevronDown size={17} />
            </summary>
            <p>{task.detail}</p>
            <p className="basis">
              {task.minutes} min × {task.runs} runs/month × 12 months
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
const awards: AwardInfo[] = [
  { name: "Best Individual in Delivery Operations", kind: "Individual award", sprite: "trophy" },
  { name: "Best Delivery Support Function", kind: "Team award", year: "FY22", sprite: "medal" },
];
function Achievements() {
  return (
    <section id="achievements" className="wrap block">
      <div className="section-top">
        <h2>Achievements</h2>
        <a href={profile.badges}>
          All skill badges <ArrowUpRight />
        </a>
      </div>
      <div className="badges">
        {credentials.map((cert) => (
          <Credential key={cert.id} cert={cert} />
        ))}
      </div>
      <div className="badges">
        {awards.map((award) => (
          <Award key={award.name} award={award} />
        ))}
      </div>
    </section>
  );
}
function Contact() {
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 3500);
    return () => clearTimeout(timer);
  }, [message]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setMessage("Copied");
    } catch {
      setMessage("Select the email address to copy it.");
    }
  }
  return (
    <section className="wrap block contact" id="contact">
      <h2>Let’s talk</h2>
      <p>Working on a data platform or hiring a data engineer?</p>
      <div className="email">
        <a href={"mailto:" + profile.email}>
          <Mail />
          {profile.email}
        </a>
        <button className="interactive" aria-label="Copy email address" data-sfx="coin" onClick={copy}>
          {message === "Copied" ? <Check /> : <Copy />}
        </button>
      </div>
      <div role="status">{message}</div>
      <div className="ctas">
        <Resume />
        <a className="phone" href={"tel:" + profile.phone.replaceAll(" ", "")}>
          <Phone size={16} />
          {profile.phone}
        </a>
      </div>
    </section>
  );
}
export default function App() {
  useEffect(wireInteractions, []);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <About />
        <Projects />
        <section className="wrap block" id="work-experience">
          <h2>Experience</h2>
          {experience.map((job) => (
            <article key={job.dates} className="job">
              <div>{job.dates}</div>
              <div>
                <h3>{job.company}</h3>
                <span>{job.role}</span>
              </div>
              <p>{job.description}</p>
            </article>
          ))}
          <p className="education">
            B.Tech in Computer Science · Dr. A.P.J. Abdul Kalam Technical University · 2019
          </p>
        </section>
        <Impact />
        <Achievements />
        <section className="wrap block" id="blogs">
          <div className="section-top">
            <h2>Writing</h2>
            <a href="https://dev.to/ayazmirza54">
              All posts on DEV <ArrowUpRight />
            </a>
          </div>
          {BLOGS.map((post) => (
            <a className="post" key={post.link} href={post.link}>
              <span>{post.date}</span>
              <strong>{post.title}</strong>
              <span>{post.readTime}</span>
              <ArrowUpRight />
            </a>
          ))}
        </section>
        <Contact />
      </main>
      <footer className="wrap">
        <span>© {new Date().getFullYear()} Ayaz Mirza</span>
        <Socials />
        <a href="#hero">
          Back to top <ArrowUp size={16} />
        </a>
      </footer>
    </>
  );
}
