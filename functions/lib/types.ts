export interface Env {
  GITHUB_TOKEN?: string;
  ADMIN_PASSWORD?: string;
  SESSION_SECRET?: string;
  GITHUB_OWNER?: string;
  GITHUB_REPO?: string;
  GITHUB_BRANCH?: string;
  ASSETS?: {
    fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
  };
}

export interface EventContext<EnvType = Env> {
  request: Request;
  env: EnvType;
  params: Record<string, string | string[]>;
  waitUntil: (promise: Promise<unknown>) => void;
  next: (input?: Request | string, init?: RequestInit) => Promise<Response>;
}

export type PagesFunction<EnvType = Env> = (
  context: EventContext<EnvType>,
) => Response | Promise<Response>;
