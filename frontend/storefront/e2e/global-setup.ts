import { seedE2eData } from "./helpers/api-seed";
import { storefrontUrl } from "./helpers/env";

async function waitForStorefront(): Promise<void> {
  const deadline = Date.now() + 60_000;
  let lastError = "Vitrin yanıt vermedi.";

  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${storefrontUrl()}/healthz`);
      if (response.ok) {
        return;
      }
      lastError = `healthz ${response.status}`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  throw new Error(`E2E vitrin hazır değil (${storefrontUrl()}): ${lastError}`);
}

export default async function globalSetup(): Promise<void> {
  await waitForStorefront();
  await seedE2eData();
}
