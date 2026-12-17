import { z } from "zod";

const api = z.url().parse(process.env.TCGDEX_API_URL ?? "https://api.tcgdex.net/v2");

export class TcgdexError extends Error {
  readonly status: number;

  constructor(path: string, status: number) {
    super(`TCGdex responded ${status} for ${path}`);
    this.name = "TcgdexError";
    this.status = status;
  }
}

export const fetchTcgdex = async (path: string, signal?: AbortSignal): Promise<unknown> => {
  const response = await fetch(`${api}/fr${path}`, {
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new TcgdexError(path, response.status);
  }

  return response.json();
};

export const isTransient = (error: unknown): boolean =>
  error instanceof TypeError || (error instanceof TcgdexError && error.status >= 500);

export const loadSource = (id: string): Promise<unknown> => {
  const load = (): Promise<unknown> => fetchTcgdex(`/sets/${id}`, AbortSignal.timeout(30000));

  return load().catch((error: unknown) => (isTransient(error) ? load() : Promise.reject(error)));
};
