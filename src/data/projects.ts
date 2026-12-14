export interface ProjectItem {
  id: string;
  name: string;
  tagline: string;
  description: string;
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
    id: "noteweb",
    name: "NoteWeb",
    tagline: "A calm, fast home for notes & ideas.",
    description:
      "Designed for distraction-free thinking — organize thoughts, study notes, and quick drafts inside a clean, sunlit web workspace built for speed.",
    image: "/images/projects/noteweb.jpg",
    alt: "Serene glass-walled anime study room overlooking blue sky with floating glowing frosted-glass notes",
    tags: ["Next.js", "Productivity", "UI/UX"],
    liveUrl: "#",
    repoUrl: "#",
    status: "Link coming soon",
  },
  {
    id: "skillverse",
    name: "SkillVerse",
    tagline: "Learn, explore, and level up step by step.",
    description:
      "A connected learning platform built to make growing new skills feel approachable, structured, and genuinely motivating.",
    image: "/images/projects/skillverse.jpg",
    alt: "Floating open-air anime library terrace above sunlit clouds with glass bridges and golden rays",
    tags: ["EdTech", "Full-Stack", "Community"],
    liveUrl: "#",
    repoUrl: "#",
    status: "Link coming soon",
  },
  {
    id: "astrny-ai",
    name: "Astrny AI",
    tagline: "Thoughtful AI built for everyday curiosity.",
    description:
      "An intelligent assistant designed to help brainstorm, write, learn, and build faster — wrapped in a calm, effortless interface.",
    image: "/images/projects/astrny-ai.jpg",
    alt: "Anime observatory balcony overlooking glowing clouds and aurora sky with a luminous crystal sphere",
    tags: ["AI", "Web App", "Interactive"],
    liveUrl: "#",
    repoUrl: "#",
    status: "Link coming soon",
  },
];
