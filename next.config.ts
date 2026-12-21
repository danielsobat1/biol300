import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";
// Repo name sets the GitHub Pages sub-path. In GitHub Actions it comes from
// GITHUB_REPOSITORY ("owner/repo"), so the same code deploys to any fork.
const repoName = process.env.GITHUB_REPOSITORY?.split("/")[1] ?? "BIOL300-practicehub";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  basePath: isGithubPages ? `/${repoName}` : "",
  assetPrefix: isGithubPages ? `/${repoName}/` : "",
  env: {
    NEXT_PUBLIC_BASE_PATH: isGithubPages ? `/${repoName}` : "",
  },
};

export default nextConfig;
