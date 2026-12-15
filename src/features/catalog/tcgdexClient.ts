import { env } from "@/lib/env";

export const tcgdexLanguage = "fr";

export class TcgdexError extends Error {
  readonly path: string;
  readonly status: number;

  constructor(path: string, status: number) {
    super(`TCGdex responded ${status} for ${path}`);
    this.name = "TcgdexError";
    this.path = path;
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
