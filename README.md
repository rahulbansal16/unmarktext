# Unmark Text

Unmark Text is a free, open-source text hygiene tool for finding and removing invisible Unicode formatting characters. The web interface runs entirely in the browser, and the same deterministic cleaner is available through a small API.

Live site: [unmarktext.com](https://unmarktext.com)

## What it does

- Finds zero-width spaces and joiners, bidirectional controls, word joiners, byte order marks, soft hyphens, and related formatting characters.
- Names each detected code point and reports how often it appears.
- Normalizes unusual spaces and Unicode composition.
- Processes pasted text locally in the web interface.
- Exposes an optional serverless JSON API for developers.

## What it does not do

Unmark Text does not claim to remove or universally detect statistical model watermarks such as SynthID. Google DeepMind's SynthID changes token probabilities during generation; it is not a hidden Unicode layer. Detection also depends on the watermark configuration and representative data.

This distinction is explained in the [technical guide](https://unmarktext.com/how-ai-text-watermarks-work) and grounded in the [official SynthID Text reference implementation](https://github.com/google-deepmind/synthid-text).

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Analytics configuration

Both integrations are optional. Leave an ID unset to omit that service from the rendered site.

```bash
NEXT_PUBLIC_GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX
NEXT_PUBLIC_CLARITY_PROJECT_ID=xxxxxxxxxx
```

Google Consent Mode v2 and Microsoft Clarity ConsentV2 default analytics storage to denied. The visitor's choice is saved in local storage. Analytics events include counts and feature actions, never pasted text.

## API

```bash
curl -X POST https://unmarktext.com/api/v1/clean \
  -H 'content-type: application/json' \
  -d '{"text":"hello\u200b world"}'
```

Requests are limited to 50,000 characters. The hosted app does not intentionally log request bodies or retain text.

## Quality checks

```bash
npm run check
```

This runs ESLint, unit tests, and a production build.

## Deploy to Vercel

1. Import this GitHub repository into Vercel or run `vercel` in the project root.
2. Add the two optional public analytics environment variables.
3. Add `unmarktext.com` and `www.unmarktext.com` under Project → Settings → Domains.
4. Keep `https://unmarktext.com` as the canonical domain and permanently redirect `www` to the apex domain.
5. Use the DNS records shown by `vercel domains inspect unmarktext.com`; do not assume a record value if Vercel shows a project-specific one.

After launch, submit `https://unmarktext.com/sitemap.xml` in Google Search Console and verify the analytics installations in GA4 and Clarity.

## Responsible use

Use this project only with text you are authorized to process. Do not use it to misrepresent authorship, evade required provenance disclosures, or interfere with safety systems.

## License

[MIT](LICENSE)
