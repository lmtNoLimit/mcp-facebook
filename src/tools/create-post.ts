import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { FacebookClient } from "../client.js";
import { wrapToolHandler } from "../utils/error-handler.js";

// POST /{page-id}/feed — publish an immediate post to the Facebook Page
const register = (server: McpServer, client: FacebookClient) => {
  server.tool(
    "facebook_create_post",
    "Create and publish an immediate post on the Facebook Page. Supports text, link, and picture attachments.",
    {
      message: z.string().min(1).describe("The text content of the post"),
      link: z
        .string()
        .url()
        .optional()
        .describe("Optional URL to attach to the post"),
      picture: z
        .string()
        .url()
        .optional()
        .describe("Optional image URL to attach to the post"),
    },
    async (args) =>
      wrapToolHandler(async () => {
        const { pageId, pageAccessToken } = client.config;
        const body: Record<string, string> = {
          message: args.message,
          access_token: pageAccessToken,
        };
        if (args.link) body.link = args.link;
        if (args.picture) body.picture = args.picture;

        const result = await client.request(`/${pageId}/feed`, {
          method: "POST",
          body: JSON.stringify(body),
        });

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      }),
  );
};

export { register };
