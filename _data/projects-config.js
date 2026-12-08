/**
GitHub Projects Configuration
Shared configuration and functions for fetching project data
*/

export const GITHUB_API = "https://api.github.com";
export const USERNAME = "p-m-p";

// Project definitions with repository names and descriptions
export const projectDefinitions = [
  {
    repo: "slider",
    title: "@boxslider",
    description:
      "A zero-dependency, lightweight content slider with multiple transition effects for modern browsers.",
  },
  {
    repo: "parsonic",
    title: "@parsonic",
    description:
      "Standalone web components for common website patterns including copy-to-clipboard, share buttons, and theme switching.",
  },
];

// Pull requests merged into other projects' main line, most relevant first.
// Stars are fetched at build time, with these counts as the fallback
export const contributionDefinitions = [
  {
    repo: "meta/docusaurus",
    title: "Docusaurus",
    contribution: "Made the feedback widget render with the site's theme",
    pullRequest: "https://github.com/meta/docusaurus/pull/11224",
    year: 2025,
    stars: 66_873,
  },
  {
    repo: "emotion-js/emotion",
    title: "Emotion",
    contribution: "Detected Vitest when warning that Emotion is loaded twice",
    pullRequest: "https://github.com/emotion-js/emotion/pull/2905",
    year: 2022,
    stars: 18_050,
  },
  {
    repo: "open-wc/custom-elements-manifest",
    title: "Custom Elements Manifest",
    contribution: "Added a default package.json config for the analyzer",
    pullRequest: "https://github.com/open-wc/custom-elements-manifest/pull/290",
    year: 2025,
    stars: 323,
  },
  {
    repo: "nestjs/passport",
    title: "NestJS Passport",
    contribution: "Fixed the length of the strategy's callback function",
    pullRequest: "https://github.com/nestjs/passport/pull/205",
    year: 2020,
    stars: 563,
  },
  {
    repo: "meta/stylex",
    title: "StyleX",
    contribution: "Fixed an import in the esbuild plugin docs",
    pullRequest: "https://github.com/meta/stylex/pull/437",
    year: 2024,
    stars: 10_556,
  },
  {
    repo: "vim-airline/vim-airline",
    title: "vim-airline",
    contribution: "Added the bubblegum theme",
    pullRequest: "https://github.com/vim-airline/vim-airline/pull/114",
    year: 2013,
    stars: 17_961,
  },
  {
    repo: "tdegrunt/jsonschema",
    title: "jsonschema",
    contribution: "Resolved sub-schemas referenced by extends",
    pullRequest: "https://github.com/tdegrunt/jsonschema/pull/122",
    year: 2015,
    stars: 1877,
  },
  {
    repo: "yeoman/generator",
    title: "Yeoman generator",
    contribution: "Used the app name set in bower.json",
    pullRequest: "https://github.com/yeoman/generator/pull/462",
    year: 2014,
    stars: 1266,
  },
  {
    repo: "alphagov/govuk_elements",
    title: "GOV.UK Elements",
    contribution: "Made the image path configurable",
    pullRequest: "https://github.com/alphagov/govuk_elements/pull/46",
    year: 2014,
    stars: 226,
  },
];

/**
Fetch repository data from GitHub API, for a repository of mine or one given
with its owner
*/
export async function fetchRepositoryData(repository) {
  const fullName = repository.includes("/")
    ? repository
    : `${USERNAME}/${repository}`;
  const url = `${GITHUB_API}/repos/${fullName}`;

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github.v3+json",
        // Use token if available (for higher rate limits)
        ...(process.env.GITHUB_TOKEN && {
          Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        }),
      },
    });

    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }

    const data = await response.json();

    return {
      stars: data.stargazers_count || 0,
      forks: data.forks_count || 0,
      url: data.html_url,
    };
  } catch (error) {
    console.warn(`Failed to fetch data for ${repository}:`, error.message);
  }
}
