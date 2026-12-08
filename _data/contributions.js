/**
Open source contributions, with stars fetched from the GitHub API and the
counts in the definitions as the fallback
*/
import {
  contributionDefinitions,
  fetchRepositoryData,
} from "./projects-config.js";

export default async function getContributions() {
  return Promise.all(
    contributionDefinitions.map(async (contribution) => {
      const repositoryData = await fetchRepositoryData(contribution.repo);
      return {
        ...contribution,
        url: repositoryData?.url ?? `https://github.com/${contribution.repo}`,
        stars: repositoryData?.stars ?? contribution.stars,
      };
    }),
  );
}
