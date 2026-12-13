import { ChartNoAxesColumn, ChevronRight, Database, MonitorCog, Workflow } from "lucide-react";
import {
  SiAmazoncloudwatch,
  SiAmazonredshift,
  SiAmazonwebservices,
  SiAnsible,
  SiDatadog,
  SiDocker,
  SiFastapi,
  SiGithubactions,
  SiGnubash,
  SiGooglecloud,
  SiGrafana,
  SiPostgresql,
  SiPython,
  SiReact,
  SiTypescript,
} from "react-icons/si";
import { toolkit } from "../constants";

type Tool = (typeof toolkit)[number][1][number];

// Use descriptive symbols for products without a mark in the icon set.
const icons = {
  "Ab Initio": [Workflow, "#7fd7ff"],
  SQL: [Database, "#81b3ff"],
  PostgreSQL: [SiPostgresql, "#86c5ff"],
  Redshift: [SiAmazonredshift, "#ba96ff"],
  "Power BI": [ChartNoAxesColumn, "#ffcc3d"],
  AWS: [SiAmazonwebservices, "#ffad42"],
  "Google Cloud": [SiGooglecloud, "#78b1ff"],
  Python: [SiPython, "#ffd65c"],
  Bash: [SiGnubash, "#9ce9a2"],
  Ansible: [SiAnsible, "#ff7676"],
  Docker: [SiDocker, "#54b9ff"],
  "Control Center": [MonitorCog, "#8ebdff"],
  Splunk: [ChevronRight, "#83e580"],
  Grafana: [SiGrafana, "#ff983d"],
  CloudWatch: [SiAmazoncloudwatch, "#ff82b9"],
  Datadog: [SiDatadog, "#c39aff"],
  TypeScript: [SiTypescript, "#68afff"],
  React: [SiReact, "#61dafb"],
  FastAPI: [SiFastapi, "#46d6bf"],
  "GitHub Actions": [SiGithubactions, "#79b5ff"],
} as const satisfies Record<Tool, readonly [typeof Workflow | typeof SiDocker, string]>;

export default function TechStack() {
  return (
    <dl id="tech-stack" aria-label="Tech stack">
      {toolkit.map(([category, tools]) => (
        <div key={category}>
          <dt>{category}</dt>
          <dd>
            <ul>
              {tools.map((name) => {
                const [Icon, color] = icons[name];
                return (
                  <li key={name}>
                    <Icon size={19} color={color} aria-hidden="true" />
                    {name}
                  </li>
                );
              })}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}
