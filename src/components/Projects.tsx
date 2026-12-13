import { useState } from "react";
import {
  ArrowUpRight,
  Search,
  X,
  Workflow,
  AudioLines,
  ScanLine,
  Terminal,
  Gamepad2,
  Bot,
  CodeXml,
} from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { allProjects, categories, featured, profile, type Project } from "@/constants";
import p1 from "@/assets/projects/p1.webp";
import p2 from "@/assets/projects/p2.webp";
import p3 from "@/assets/projects/p3.webp";
import p4 from "@/assets/projects/p4.webp";
import p5 from "@/assets/projects/p5.webp";
import p6 from "@/assets/projects/p6.webp";
import p7 from "@/assets/projects/p7-poster.webp";
import demo from "@/assets/projects/p7.mp4";
import p8 from "@/assets/projects/p8.webp";
import p9 from "@/assets/projects/p9.webp";

const media: Record<string, string> = { p1, p2, p3, p4, p5, p6, p7, p8, p9 };
const icons = [Workflow, AudioLines, ScanLine, Terminal, Gamepad2, Bot];
const filters: Record<string, Project[]> = { Featured: featured, All: allProjects, ...categories };

function Card({ project }: { project: Project }) {
  const index = featured.indexOf(project);
  const Icon = icons[index] ?? CodeXml;
  const { image, title, description, technologies, githubLink, liveLink } = project;
  return (
    <article className="project">
      {image ? (
        image === "p7" ? (
          <video
            controls
            muted
            playsInline
            poster={p7}
            src={demo}
            preload="none"
            aria-label="EC2 Manager demonstration"
          />
        ) : (
          <img src={media[image]} alt="" loading="lazy" />
        )
      ) : (
        <div className={"project-icon tone-" + index}>
          <Icon size={25} aria-hidden />
        </div>
      )}
      <h3>{title}</h3>
      <p>{description}</p>
      <div className="tags">
        {technologies?.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <div className="actions">
        {githubLink && (
          <a href={githubLink} aria-label={"Source for " + title + " on GitHub"}>
            <FaGithub /> Source
          </a>
        )}
        {liveLink && (
          <a href={liveLink} aria-label={"Live site for " + title}>
            Live site <ArrowUpRight size={16} />
          </a>
        )}
      </div>
    </article>
  );
}
export default function Projects() {
  const [filter, setFilter] = useState("Featured");
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const results = filters[filter].filter((p) =>
    [p.title, p.description, ...(p.technologies ?? [])].join(" ").toLowerCase().includes(query),
  );
  return (
    <section className="wrap block" id="projects" aria-labelledby="projects-title">
      <div className="section-top">
        <h2 id="projects-title">Projects</h2>
        <a href={profile.github + "?tab=repositories"}>
          More on GitHub <ArrowUpRight />
        </a>
      </div>
      <div className="filters interactive">
        <div role="group" aria-label="Filter projects">
          {Object.keys(filters).map((name) => (
            <button
              key={name}
              aria-pressed={filter === name}
              onClick={() => {
                setFilter(name);
                setSearch("");
              }}
            >
              {name}
              {name === "All" && " (" + allProjects.length + ")"}
            </button>
          ))}
        </div>
        <label>
          <Search size={17} />
          <input
            aria-label="Search projects and tools"
            placeholder="Search projects"
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              if (filter === "Featured") setFilter("All");
            }}
          />
        </label>
      </div>
      <span className="sr" role="status">
        {results.length} projects
      </span>
      <div className="cards">
        {results.map((project) => (
          <Card key={project.title} project={project} />
        ))}
      </div>
      {!results.length && (
        <div className="empty">
          No matches in {filter}.{" "}
          <button
            onClick={() => {
              setSearch("");
              setFilter("All");
            }}
          >
            <X size={16} /> Reset filters
          </button>
        </div>
      )}
    </section>
  );
}
