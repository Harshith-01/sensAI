import { parseAppConfig, type AppConfig } from '@sensai/contracts';

let appConfig: AppConfig | undefined;

export async function loadAppConfig(): Promise<AppConfig> {
  if (appConfig) {
    return appConfig;
  }

  const response = await fetch('/app-config.json', { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(`Unable to load app configuration (${response.status}).`);
  }

  appConfig = parseAppConfig(await response.json());
  return appConfig;
}

export function getAppConfig(): AppConfig {
  if (!appConfig) {
    throw new Error('Application configuration has not been loaded.');
  }
  return appConfig;
}
