import { createAppAuth } from "@octokit/auth-app";
import { Octokit } from "@octokit/core";

function getGitHubAppCredentials() {
  const appId = process.env.GITHUB_APP_ID;
  const privateKey = process.env.GITHUB_PRIVATE_KEY;

  if (!appId || !privateKey) {
    throw new Error(
      "GITHUB_APP_ID and GITHUB_PRIVATE_KEY are required when the GitHub integration is enabled",
    );
  }

  return { appId, privateKey: privateKey.replace(/\\n/g, "\n") };
}

export function getAppOctokit() {
  const { appId, privateKey } = getGitHubAppCredentials();
  return new Octokit({
    authStrategy: createAppAuth,
    auth: { appId, privateKey },
  });
}

export function getInstallationOctokit(installationId: number) {
  const { appId, privateKey } = getGitHubAppCredentials();
  return new Octokit({
    authStrategy: createAppAuth,
    auth: { appId, privateKey, installationId },
  });
}
