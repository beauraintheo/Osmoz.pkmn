import { env } from "../../src/lib/env.ts";

export const tcgdexLanguage = "fr";

export class TcgdexError extends Error {
  readonly status: number;

  constructor(path: string, status: number) {
    super(`TCGdex responded ${status} for ${path}`);
    this.name = "TcgdexError";
    this.status = status;
  }
}

export const fetchTcgdex = async (path: string, signal?: AbortSignal): Promise<unknown> => {
  const response = await fetch(`${env.VITE_TCGDEX_API_URL}/${tcgdexLanguage}${path}`, {
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new TcgdexError(path, response.status);
  }

  return response.json();
};

const maxRetries = 1;

export const shouldRetryTcgdex = (failureCount: number, error: Error): boolean => {
  const transient =
    error instanceof TypeError || (error instanceof TcgdexError && error.status >= 500);

  return transient && failureCount < maxRetries;
};

export const loadSource = async (id: string): Promise<unknown> => {
  const load = (): Promise<unknown> => fetchTcgdex(`/sets/${id}`, AbortSignal.timeout(30000));

  try {
    return await load();
  } catch (error) {
    if (error instanceof Error && shouldRetryTcgdex(0, error)) {
      return load();
    }

    throw error;
  }
};
