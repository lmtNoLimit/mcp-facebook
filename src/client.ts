import { createLogger } from "./utils/logger.js";
import type { FacebookConfig, GraphApiResponse } from "./types.js";

const logger = createLogger("facebook");
const API_VERSION = "v25.0";
const BASE_URL = `https://graph.facebook.com/${API_VERSION}`;

const createClient = () => {
  const { FACEBOOK_PAGE_ID, FACEBOOK_PAGE_ACCESS_TOKEN } = process.env;
  if (!FACEBOOK_PAGE_ID || !FACEBOOK_PAGE_ACCESS_TOKEN) {
    throw new Error(
      "Missing Facebook credentials. Set FACEBOOK_PAGE_ID and FACEBOOK_PAGE_ACCESS_TOKEN env vars.",
    );
  }

  const config: FacebookConfig = {
    pageId: FACEBOOK_PAGE_ID,
    pageAccessToken: FACEBOOK_PAGE_ACCESS_TOKEN,
    apiVersion: API_VERSION,
  };

  const request = async <T = unknown>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<GraphApiResponse<T>> => {
    const url = new URL(`${BASE_URL}${endpoint}`);
    if (!options.method || options.method === "GET") {
      url.searchParams.set("access_token", config.pageAccessToken);
    }
    const response = await fetch(url.toString(), {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
    const data = (await response.json()) as GraphApiResponse<T>;
    if (data.error) {
      throw new Error(
        `Graph API error: ${data.error.message} (code: ${data.error.code})`,
      );
    }
    return data;
  };

  logger.info("Facebook Graph API client initialized");
  return { config, request };
};

export { createClient };
export type FacebookClient = ReturnType<typeof createClient>;
