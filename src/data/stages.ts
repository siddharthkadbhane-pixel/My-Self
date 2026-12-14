export interface StoryStage {
  id: string;
  stageNumber: string;
  chapterLabel?: string;
  title: string;
  subtitle: string;
  shortDescription: string;
  fullStory: string;
  image: string;
  alt: string;
  aspect: "portrait" | "square";
  accentGlow: string;
  tags: string[];
  /** Extra CSS object-position tweaks for crisp framing */
  objectPosition?: string;
  /** Subtle scale crop (used for Stage 09 to keep borders clean and logo-free) */
  frameScale?: number;
  /** Right-aligned Tidalia-style floating metadata pills */
  meta?: { mood: string; texture: string; tempo: string };
}

export const HERO_STAGE: StoryStage = {
  id: "stage-01",
  stageNumber: "01",
  title: "SIDDHARTH",
  subtitle: "Computer Engineer · Developer · Nature Explorer",
  shortDescription:
    "Building interactive web worlds, intelligent software, and creative digital experiences.",
  fullStory:
    "Every journey begins under an open sky. Between lines of code, sunlit trails, and quiet curiosity, this space captures the worlds that shape how I build, design, and explore.",
  image: "/images/stage-01-hero.jpg",
  alt: "Anime boy with glasses and tie blowing in the wind in a vibrant flower field under a deep blue sky",
  aspect: "portrait",
  accentGlow: "rgba(56, 189, 248, 0.32)",
  tags: ["Computer Engineering", "Interactive Web", "Nature"],
  objectPosition: "center 32%",
};

export const STORY_CHAPTERS: StoryStage[] = [
  {
    id: "stage-02",
    stageNumber: "02",
    chapterLabel: "01 / 06",
    title: "Foundations & Discipline",
    subtitle: "Computer Engineering Roots",
    shortDescription:
      "Curiosity, consistency, and climbing step-by-step toward mastery—turning foundational engineering habits into craft.",
    fullStory:
      "Every complex system rests on quiet fundamentals. Like sunlit concrete stairs shaded by spring blossoms, computer engineering taught me patience: breaking hard problems into clear steps, debugging calmly, and showing up every day with fresh eyes.",
    image: "/images/stage-02-stairs.jpg",
    alt: "Anime boy in school uniform standing on sunlit concrete stairs under blooming white flowers",
    aspect: "portrait",
    accentGlow: "rgba(255, 228, 181, 0.28)",
    tags: ["CS Fundamentals", "Problem Solving", "Daily Craft"],
    objectPosition: "center 30%",
    meta: { mood: "Disciplined", texture: "Sun-Dappled", tempo: "82 BPM" },
  },
  {
    id: "stage-03",
    stageNumber: "03",
    chapterLabel: "02 / 06",
    title: "Quiet Craft & Design",
    subtitle: "UI/UX Design, Art & Storytelling",
    shortDescription:
      "Turning blank pages into expressive interfaces, thoughtful layouts, and memorable visual worlds over warm sunlight and iced coffee.",
    fullStory:
      "Great software feels effortless because someone cared about the smallest stroke. Sketching by a sunlit window mirrors how I approach UI/UX: exploring proportions, visual rhythm, and emotion before writing a single line of CSS.",
    image: "/images/stage-03-cafe.jpg",
    alt: "Anime boy sketching a portrait in a spiral notebook by a sunlit cafe window with iced coffee",
    aspect: "portrait",
    accentGlow: "rgba(251, 191, 36, 0.3)",
    tags: ["UI/UX Design", "Sketching", "Visual Storytelling"],
    objectPosition: "center 35%",
    meta: { mood: "Quiet Craft", texture: "Warm Paper", tempo: "76 BPM" },
  },
  {
    id: "stage-04",
    stageNumber: "04",
    chapterLabel: "03 / 06",
    title: "Flow State & Soundtracks",
    subtitle: "Music & Deep Focus",
    shortDescription:
      "Rhythm, calm, and late-night soundtracks that quiet the noise and unlock deep, uninterrupted creative coding.",
    fullStory:
      "With headphones on and sunlight drifting through the leaves, time slows down. Music shapes the cadence of my work—guiding architecture sessions, motion choreography, and the delicate balance between energy and restraint.",
    image: "/images/stage-04-park.jpg",
    alt: "Anime boy with over-ear headphones resting on a park bench beneath golden sunbeams and butterflies",
    aspect: "square",
    accentGlow: "rgba(163, 230, 53, 0.28)",
    tags: ["Deep Work", "Soundtracks", "Atmosphere"],
    objectPosition: "center 40%",
    meta: { mood: "Dreamlike", texture: "Golden Mist", tempo: "88 BPM" },
  },
  {
    id: "stage-05",
    stageNumber: "05",
    chapterLabel: "04 / 06",
    title: "The Path Forward",
    subtitle: "Growth & Engineering Direction",
    shortDescription:
      "Navigating crossroads between clean technology, ambitious software projects, and uncharted paths toward towering skies.",
    fullStory:
      "Engineering is a railway that stretches beyond the horizon. Every crossroads asks what kind of builder I want to be—choosing sustainable systems, modern web architecture, and purposeful tools that genuinely elevate people.",
    image: "/images/stage-05-tracks.jpg",
    alt: "Three-quarter back view of anime boy walking along railway tracks toward giant cumulus clouds and solar hills",
    aspect: "portrait",
    accentGlow: "rgba(59, 130, 246, 0.3)",
    tags: ["Architecture", "Clean Tech", "Direction"],
    objectPosition: "center 42%",
    meta: { mood: "Forward", texture: "Skyline", tempo: "94 BPM" },
  },
  {
    id: "stage-06",
    stageNumber: "06",
    chapterLabel: "05 / 06",
    title: "New Horizons",
    subtitle: "Nature Lover & Coastal Explorer",
    shortDescription:
      "Stepping onto open platforms where sea breeze, distant lighthouses, and fresh perspectives recharge the mind.",
    fullStory:
      "Screens reveal what we already know; horizons reveal what we have yet to imagine. Visiting coastal trails and watching ships drift across blue water keeps my creative perspective wide, humble, and endlessly curious.",
    image: "/images/stage-06-coast.jpg",
    alt: "Anime boy standing on a seaside wooden train platform looking back with sparkling ocean and seagulls",
    aspect: "portrait",
    accentGlow: "rgba(14, 165, 233, 0.32)",
    tags: ["Travel", "Open Horizons", "Perspective"],
    objectPosition: "center 36%",
    meta: { mood: "Expansive", texture: "Sea Breeze", tempo: "84 BPM" },
  },
  {
    id: "stage-07",
    stageNumber: "07",
    chapterLabel: "06 / 06",
    title: "Unbound Freedom",
    subtitle: "Nature's Energy & Creative Ambition",
    shortDescription:
      "Breathing in golden-hour air, standing in the daisy meadow, and chasing bold digital ideas without arbitrary limits.",
    fullStory:
      "The best ideas arrive when you step back far enough to feel the wind. Sunset light over the hills reminds me why I build: not just to ship features, but to craft moments of wonder that make people pause and smile.",
    image: "/images/stage-07-meadow.jpg",
    alt: "Anime boy with arms spread wide in a golden daisy meadow facing a glowing sunset and flying birds",
    aspect: "portrait",
    accentGlow: "rgba(251, 146, 60, 0.32)",
    tags: ["Freedom", "Golden Hour", "Ambition"],
    objectPosition: "center 45%",
    meta: { mood: "Unbound", texture: "Golden Hour", tempo: "96 BPM" },
  },
];

export const SUMMIT_STAGE: StoryStage = {
  id: "stage-08",
  stageNumber: "08",
  chapterLabel: "CLIMAX",
  title: "Above the Clouds",
  subtitle: "Nature Explorer & Big-Picture Vision",
  shortDescription:
    "Perched above snow-capped peaks and a turquoise valley river—where a love for nature meets long-term creative ambition.",
  fullStory:
    "Reaching the summit changes the scale of everything below. From here, engineering, art, music, and exploration aren't separate tracks—they're one connected landscape waiting to be explored and built upon.",
  image: "/images/stage-08-summit.jpg",
  alt: "Anime boy sitting on a flower-covered cliff edge under a blossoming tree overlooking snow-capped mountains and a turquoise river",
  aspect: "portrait",
  accentGlow: "rgba(34, 211, 238, 0.32)",
  tags: ["Big Picture", "Mountains", "Vision"],
  objectPosition: "center 38%",
};

export const BONUS_CAMERA_STAGE: StoryStage = {
  id: "bonus-camera",
  stageNumber: "✦",
  chapterLabel: "FIELD NOTE",
  title: "Chasing Light",
  subtitle: "Photography & Visual Memory",
  shortDescription:
    "Capturing golden meadows, passing clouds, and quiet frames with a vintage lens—training the eye for composition.",
  fullStory:
    "Photography sharpens how I see color, depth, and negative space. Every frame captured in a field of wildflowers feeds directly back into the lighting, pacing, and mood of the interfaces I design.",
  image: "/images/bonus-camera.jpg",
  alt: "Anime boy holding a vintage camera in a vast yellow flower field under blue sky and puffy clouds",
  aspect: "portrait",
  accentGlow: "rgba(250, 204, 21, 0.32)",
  tags: ["Photography", "Composition", "Wildflowers"],
  objectPosition: "center 36%",
};

export const CLOSING_STAGE: StoryStage = {
  id: "stage-09",
  stageNumber: "09",
  chapterLabel: "EPILOGUE",
  title: "UNTIL THE NEXT HORIZON",
  subtitle: "Coffee-Fueled Creativity & Everyday Calm",
  shortDescription:
    "Thanks for exploring my world. Let's connect and build something memorable.",
  fullStory:
    "Between the green tram and distant snowy peaks, every great project starts with a simple conversation and a cup of coffee. Whether it's an interactive website, an ambitious product, or a wild creative experiment—let's build it.",
  image: "/images/stage-09-closing.jpg",
  alt: "Anime boy with glasses, cheek bandage, dark grey jacket, holding a coffee cup beside a green tram and snowy mountain",
  aspect: "portrait",
  accentGlow: "rgba(125, 211, 252, 0.32)",
  tags: ["Connect", "Collaborate", "Coffee"],
  objectPosition: "center 18%",
  frameScale: 1.14,
};

export const CAROUSEL_STAGES: StoryStage[] = [
  ...STORY_CHAPTERS,
  SUMMIT_STAGE,
  BONUS_CAMERA_STAGE,
];
