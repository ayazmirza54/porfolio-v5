export const profile = {
  name: "Ayaz Mirza",
  email: "ayazmirza54@gmail.com",
  phone: "+91 9889017774",
  location: "Lucknow, India",
  resume: "/AyazMirzaResume.pdf",
  github: "https://github.com/ayazmirza54",
  linkedin: "https://www.linkedin.com/in/ayazmirza54",
  badges: "https://www.credly.com/users/ayaz-mirza.3ac59e39",
};

export const nav = [
  ["about", "About"],
  ["projects", "Projects"],
  ["work-experience", "Experience"],
  ["impact", "Impact"],
  ["achievements", "Achievements"],
  ["blogs", "Writing"],
] as const;

export const experience = [
  {
    dates: "Nov 2025 – Present",
    company: "Wipro",
    role: "Senior Consultant · Banking",
    description:
      "I run the Ab Initio platform on AWS for a UK bank. I monitor batch runs in Control Center, manage access in Metadata Hub and promote tested Redshift changes to production.",
  },
  {
    dates: "Nov 2019 – Oct 2025",
    company: "Wipro",
    role: "Data Engineering · Telecom",
    description:
      "I built and scheduled Ab Initio pipelines for an Indonesian telecom provider. I used Splunk and Grafana to trace failed campaign deliveries and automated recovery for recurring job failures with Shell and Ansible.",
  },
  {
    dates: "Jun 2019 – Oct 2019",
    company: "Cosmo Info Solutions",
    role: "Frontend Developer",
    description:
      "I built responsive landing pages with React, JavaScript and CSS, testing layouts across mobile and desktop browsers.",
  },
];

export const toolkit = [
  ["Data engineering", ["Ab Initio", "SQL", "PostgreSQL", "Redshift", "Power BI"]],
  ["Cloud & automation", ["AWS", "Google Cloud", "Python", "Bash", "Ansible", "Docker"]],
  ["Monitoring", ["Control Center", "Splunk", "Grafana", "CloudWatch", "Datadog"]],
  ["Web & tooling", ["TypeScript", "React", "FastAPI", "GitHub Actions"]],
] as const;

// Estimates from the time spent per manual run and the monthly frequency.
export const automations = [
  {
    name: "Server health checks",
    runs: 30,
    minutes: 40,
    detail:
      "A script gathers EC2, Control Center, Datadog and CloudWatch checks and posts a morning summary to Teams.",
  },
  {
    name: "Server monitoring",
    runs: 60,
    minutes: 10,
    detail:
      "Threshold alerts flag high CPU, memory or disk use so the team can skip twice-daily manual checks.",
  },
  {
    name: "Missing-file alerts",
    runs: 30,
    minutes: 15,
    detail: "When a source file misses its cutoff, the owner gets an alert before the batch starts.",
  },
  {
    name: "Ab Initio job recovery",
    runs: 12,
    minutes: 25,
    detail:
      "Shell and Ansible restart jobs after known failures and send the relevant log line to the owner.",
  },
  {
    name: "EC2 and S3 backups",
    runs: 4,
    minutes: 60,
    detail: "Scheduled EC2 snapshots and S3 syncs notify the team if a backup fails.",
  },
].map((task) => ({ ...task, hours: (task.minutes * task.runs * 12) / 60 }));
export const annualHours = automations.reduce((sum, task) => sum + task.hours, 0);

export const credentials = [
  {
    name: "Gemini Agent Development",
    image: "/cert-gemini-agent.png",
    shape: "square",
    skills: ["ADK agents", "MCP and A2A", "Agent memory"],
    level: "Google Cloud Partner Specialist",
    issued: "Aug 2026",
    expires: "Feb 2027",
    id: "70568b01-d8b0-4b96-a649-4593790a60ad",
  },
  {
    name: "Associate Cloud Engineer",
    image: "/cert-gcp-ace.webp",
    shape: "round",
    skills: ["Compute", "Networking", "Access control"],
    level: "Google Cloud Certified",
    issued: "Dec 2025",
    expires: "Dec 2028",
    id: "0feeccc5-597a-4f76-8975-a717592d4ee1",
  },
];

export type Project = {
  title: string;
  description: string;
  technologies?: string[];
  githubLink: string | null;
  liveLink: string | null;
  image?: string | null;
};
function repo(
  title: string,
  slug: string,
  description: string,
  technologies: string[],
  liveLink: string | null = null,
): Project {
  return { title, description, technologies, githubLink: profile.github + "/" + slug, liveLink };
}
const openitio = repo(
  "Openitio",
  "openitio",
  "Draw ETL pipelines on a canvas, run partitions in parallel and restart failed jobs from checkpoints.",
  ["Python", "SQLite", "Excalidraw"],
);
const factory = repo(
  "Factory OS · Night Watch",
  "factory-os-the-night-watch",
  "A simulated on-call shift where engineers triage pipeline failures and approve fixes by voice in Hindi or English.",
  ["Gemini", "Voice AI", "ETL"],
  "https://factory-os-night-watch.vercel.app/",
);
const pixelbench = repo(
  "PixelBench",
  "pixelbench",
  "Test how well AI models turn screenshots into working interfaces across 22 public challenges.",
  ["Chromium", "Vision AI", "SSIM"],
);
const unlinux = repo(
  "unlinux",
  "unlinux",
  "Run ARM64 Linux programs on an x86-64 machine with a CPU interpreter and system call emulator.",
  ["Rust", "Linux", "ARM64"],
);
const gamepad = repo(
  "GamepadMouse",
  "gamepadmouse",
  "Navigate Windows with a game controller and dictate instructions to coding agents.",
  ["Windows", "Gamepad", "Voice"],
);
const automate = repo(
  "Engineer & Automate Anything",
  "engineer-and-automate-anything",
  "Two reusable agent skills for planning software changes and turning recurring tasks into tested workflows.",
  ["Codex", "Markdown", "Automation"],
);
const manuals = repo(
  "Open Manuals",
  "manuals",
  "Offline reference guides for Linux commands, SQL queries and AWS services.",
  ["Linux", "AWS", "SQL"],
  "https://openmanuals.vercel.app/",
);
const echofy = repo("Echofy", "echofy", "Dictate text locally on Windows.", ["Windows", "Dictation"]);
const buy = repo(
  "BuySense",
  "buysense",
  "Compare marketplace prices, specifications and review summaries from a product link.",
  ["React", "FastAPI", "AI"],
);

const WEBDEV_AI_PROJECTS: Project[] = [
  {
    title: "DraftBuddy",
    description: "Turn rough notes into a first draft for Teams, Slack, email or LinkedIn.",
    image: "p9",
    liveLink: "https://draftbuddyy.vercel.app/",
    githubLink: "https://github.com/ayazmirza54/draftbuddy/",
  },
  {
    title: "Text to Content AI",
    description: "Generate a first draft from a short text prompt with Gemini.",
    image: "p1",
    liveLink: "https://texttocontent.vercel.app/",
    githubLink: "https://github.com/ayazmirza54/text-to-content-ai/",
    technologies: ["Gemini API"],
  },
  {
    title: "IntelliSketch",
    description:
      "IntelliSketch is an AI-powered drawing app that uses Google Gemini API to interpret and solve mathematical sketches and graphical problems in real-time.",
    image: "p2",
    liveLink: "https://intellisketch.vercel.app/",
    githubLink: "https://github.com/ayazmirza54/intellisketch/",
    technologies: ["Gemini API"],
  },
  {
    title: "Text/Code Utils.AI",
    description:
      "Text and Code Utilities: AI-enhanced tool by Google Gemini, offering streamlined text analysis and code generation.",
    image: "p3",
    liveLink: "https://text-code-util-aiprod.vercel.app/",
    githubLink: "https://github.com/ayazmirza54/text-code-util.aiprod/",
  },
  {
    title: "Chat2PDF",
    description: "AI-powered app for conversational PDF interaction using Gemini and LangChain.",
    image: "p4",
    liveLink: "https://chat2pdf-using-gemini.streamlit.app/",
    githubLink: "https://github.com/ayazmirza54/chat2pdf-using-gemini",
    technologies: ["Gemini API", "LangChain", "Streamlit"],
  },
];

// ============ Projects: DevOps ============
const DEVOPS_PROJECTS: Project[] = [
  {
    title: "UnixBot",
    description: "Describe a shell task in plain language to get a Unix command.",
    image: "p5",
    liveLink: "https://unix-bot.streamlit.app/",
    githubLink: "https://github.com/ayazmirza54/unixbot",
    technologies: ["Gemini API", "Streamlit"],
  },
  {
    title: "QuerySmith",
    description: "Generate SQL queries from natural-language questions with Gemini.",
    image: "p6",
    liveLink: "https://query-smith.streamlit.app/",
    githubLink: "https://github.com/ayazmirza54/chat-with-db",
    technologies: ["Gemini API", "SQL", "Streamlit"],
  },
  {
    title: "EC2 Manager TUI",
    description: "Manage EC2 instances from a Python terminal interface built on the AWS SDK.",
    image: "p7",
    liveLink: null,
    githubLink: "https://github.com/ayazmirza54/ec2-manager-tui",
    technologies: ["Python", "AWS SDK", "EC2"],
  },
  {
    title: "Keep Alive EC2 Script",
    description: "This script keeps an EC2 instance alive by pinging it every 10 minutes.",
    image: "p8",
    liveLink: null,
    githubLink: "https://github.com/ayazmirza54/pingservice",
    technologies: ["AWS EC2"],
  },
  {
    title: "System Metrics Logging Script",
    description: "This script logs system metrics (CPU usage and memory usage) to a PostgreSQL database.",
    image: null,
    liveLink: null,
    githubLink: "https://github.com/ayazmirza54/system-metrics-monitoring-script",
    technologies: ["PostgreSQL"],
  },
];

// ============ Projects: Other Noteworthy ============
const OTHER_PROJECTS: Project[] = [
  {
    title: "StudySensei",
    description: "Quiz Generator using Gemini AI API",
    githubLink: "https://github.com/ayazmirza54/studysensei/",
    liveLink: "https://studysensei.vercel.app/",
    technologies: ["React", "TailwindCSS", "Gemini AI API"],
  },
  {
    title: "Movie Finder",
    description: "Movie Finder app using the Movie Database API",
    githubLink: "https://github.com/ayazmirza54/movie-finder",
    liveLink: "https://movie-finder-lake-six.vercel.app/",
    technologies: ["JavaScript", "HTML/CSS", "Movie Database API"],
  },
  {
    title: "Stone Paper Scissors",
    description: "Stone Paper Scissor Game using React and TailwindCSS",
    githubLink: null,
    liveLink: "https://rock-paper-scrissors.netlify.app/",
    technologies: ["HTML/CSS", "JavaScript"],
  },
  {
    title: "Quote Generator",
    description: "Quote Generator using an external API",
    githubLink: null,
    liveLink: "https://quote-generator-live.netlify.app",
    technologies: ["React", "NodeJS", "Axios"],
  },
];

export const categories = {
  "Data & cloud": [openitio, factory, ...DEVOPS_PROJECTS],
  "AI & web": [pixelbench, buy, ...WEBDEV_AI_PROJECTS, ...OTHER_PROJECTS],
  "Developer tools": [unlinux, gamepad, automate, manuals, echofy],
};
export const allProjects = Object.values(categories).flat();
export const featured = [openitio, factory, pixelbench, unlinux, gamepad, automate];

export const BLOGS = [
  {
    title: "Building IntelliSketch, an AI drawing tool",
    date: "Oct 12, 2024",
    readTime: "5 min read",
    link: "https://dev.to/ayazmirza54/intellisketch-ai-powered-drawing-tool-3i8e",
  },
  {
    title: "Migrating my app from the ChatGPT API to Gemini",
    date: "Sept 14, 2024",
    readTime: "4 min read",
    link: "https://dev.to/ayazmirza54/migrating-my-app-from-chatgpt-api-to-gemini-ai-api-557o",
  },
  {
    title: "Running ChatGPT in a loop with BabyAGI and AutoGPT",
    date: "Apr 13, 2023",
    readTime: "6 min read",
    link: "https://dev.to/ayazmirza54/chatgpt-on-loop-using-babyagi-and-autogpt-29c8",
  },
  {
    title: "Text and Code Utilities App using OpenAI API",
    date: "Jan 28, 2023",
    readTime: "7 min read",
    link: "https://dev.to/ayazmirza54/text-and-code-utilities-app-using-openai-api-4m13",
  },
];
