import fs from "node:fs";
import path from "node:path";
import { PortfolioExperience } from "@/components/PortfolioExperience";

export default function HomePage() {
  const videoMap: Record<number, string> = {};
  const videosDir = path.join(process.cwd(), "public", "videos");

  if (fs.existsSync(videosDir)) {
    for (let i = 1; i <= 9; i++) {
      for (const ext of ["mp4", "webm"]) {
        if (fs.existsSync(path.join(videosDir, `${i}.${ext}`))) {
          videoMap[i] = `/videos/${i}.${ext}`;
          break;
        }
      }
    }
  }

  return <PortfolioExperience videoMap={videoMap} />;
}
