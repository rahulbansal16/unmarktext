import { SITE_URL } from "@/lib/site";
import { tools } from "@/lib/tools";

export function GET() {
  const body = `# Unmark Text

> Unmark Text is a free, open-source browser tool for inspecting and removing invisible Unicode formatting characters from text.

## Important limitation

Unmark Text does not claim to remove or universally detect statistical watermarks such as SynthID. SynthID changes token probabilities during model generation and is not a hidden-character layer.

## Pages

- Home and text cleaner: ${SITE_URL}
- Tools index: ${SITE_URL}/tools
${tools.map((tool) => `- ${tool.name}: ${SITE_URL}/${tool.slug}`).join("\n")}
- Claude connector (MCP server ${SITE_URL}/mcp, no sign-in): ${SITE_URL}/claude-connector
- Technical guide: ${SITE_URL}/how-ai-text-watermarks-work
- Privacy: ${SITE_URL}/privacy
- Source: https://github.com/rahulbansal16/unmarktext
`;

  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
