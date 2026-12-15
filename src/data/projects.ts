export interface ProjectItem {
  id: string;
  name: string;
  tagline: string;
  shortDescription: string;
  fullDescription: string;
  highlights: string[];
  meta?: { label: string; value: string }[];
  image: string;
  alt: string;
  tags: string[];
  /** Replace with live URL anytime */
  liveUrl: string;
  /** Replace with GitHub repo URL anytime */
  repoUrl: string;
  status: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: "astrnya-core-v1",
    name: "Astrnya-Core-v1",
    tagline: "Game Management AI Engine",
    shortDescription:
      "A compact 501.97M-parameter game management AI engine built on the DMFT V2.1 dilated causal MoE-SSM architecture — delivering real-time, deterministic NPC dialogue, boss combat, narrative pacing, and quests without cloud LLM overhead.",
    fullDescription:
      "Astrnya-Core-v1 is a compact, 501.97M-parameter game management AI engine built on the DMFT V2.1 dilated causal MoE-SSM architecture. Designed as a lightweight, real-time sidecar for indie game workflows, it delivers deterministic, low-latency intelligence without the hardware overhead of large cloud LLMs. Currently an early-stage research prototype, it runs via a FastAPI sidecar paired with a no-code web control studio, enabling seamless integration into game engines using C#, GDScript, or C++.",
    highlights: [
      "NPC Dialogue: Context-aware, real-time character conversations.",
      "Tactical Boss Combat: Adaptive decision-making and combat behavior management.",
      "Dynamic Narrative Direction: Real-time pacing and story-state adjustments based on player actions.",
      "Procedural Quest Generation: Structured, on-the-fly mission and objective creation.",
      "Prefix-Trie constrained decoding + guardrail validator enforcing engine action whitelists.",
      "FastAPI sidecar + no-code web control studio for C#, GDScript, and C++ engines.",
    ],
    meta: [
      { label: "Model Scale", value: "501.97M Params" },
      { label: "Architecture", value: "DMFT V2.1 MoE-SSM" },
      { label: "Context", value: "2,047 Tokens · O(1)" },
    ],
    image: "/images/projects/astrnya-ai.jpg",
    alt: "Anime game-world command deck with translucent boss combat, dialogue, and quest holograms under twilight aurora sky",
    tags: ["AI Engine", "MoE-SSM", "FastAPI", "Game Dev"],
    liveUrl: "https://huggingface.co/Siddharthpixel/astrnya-core-v1",
    repoUrl: "https://github.com/siddharthkadbhane-pixel",
    status: "Hugging Face",
  },
  {
    id: "skillverse",
    name: "SkillVerse",
    tagline: "Proof Over Claims",
    shortDescription:
      "A developer verification and professional portfolio platform connecting GitHub repositories to replace self-assessed resumes with evidence-based skill proof and contribution tracking.",
    fullDescription:
      "SkillVerse is a developer verification and professional portfolio platform designed to bridge the gap between claimed skills and actual technical abilities. Focusing on evidence-based verification rather than traditional resumes or self-assessed ratings, developers can connect their GitHub repositories, showcase real projects, demonstrate technical contributions, and build a credible professional identity.",
    highlights: [
      "GitHub integration and automated repository analysis.",
      "Evidence-based developer skill verification.",
      "Verified skill reviews and transparent assessments.",
      "Developer profiles and professional portfolios.",
      "Project contribution tracking.",
      "Authentication and secure data management.",
    ],
    meta: [
      { label: "Philosophy", value: "Proof Over Claims" },
      { label: "Integration", value: "GitHub Analysis" },
      { label: "Focus", value: "Verified Portfolios" },
    ],
    image: "/images/projects/skillverse.jpg",
    alt: "Bright anime developer studio terrace above clouds with glowing contribution graphs and verified badge glass panels",
    tags: ["GitHub", "Verification", "Full-Stack", "Portfolio"],
    liveUrl: "https://skill-verse-roan.vercel.app/",
    repoUrl: "https://github.com/siddharthkadbhane-pixel",
    status: "Live",
  },
  {
    id: "note-web-app",
    name: "Note Web App",
    tagline: "Simple, Organized Digital Notes",
    shortDescription:
      "A centralized, responsive web workspace for creating, tagging, pinning, searching, and autosaving personal notes with secure storage and timestamps.",
    fullDescription:
      "The Note Web App is a web-based application designed to help users create, organize, manage, and access their digital notes efficiently. It offers a calm, fast alternative to traditional note-taking by keeping important information in one centralized digital workspace with categories, tags, search, pinning, timestamps, and reliable autosave.",
    highlights: [
      "User registration, authentication, and secure personal storage.",
      "Create, edit, and delete notes effortlessly.",
      "Organize notes using categories and tags.",
      "Fast search and filter across notes.",
      "Pin important notes with automatic timestamps.",
      "Autosave functionality with a responsive UI.",
    ],
    meta: [
      { label: "Workspace", value: "Centralized Notes" },
      { label: "Safety", value: "Autosave + Auth" },
      { label: "Experience", value: "Responsive UI" },
    ],
    image: "/images/projects/noteweb.jpg",
    alt: "Sunlit minimalist anime desk overlooking blue sky with floating pinned frosted-glass note cards and iced coffee",
    tags: ["Web App", "Productivity", "Auth", "Autosave"],
    liveUrl: "https://note-web-ecru.vercel.app/",
    repoUrl: "https://github.com/siddharthkadbhane-pixel",
    status: "Live",
  },
];
