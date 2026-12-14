export type ToolId = "ai-text-cleaner" | "em-dash-remover" | "remove-markdown" | "smart-quotes" | "invisible-character-detector";

export type ToolFaq = { question: string; answer: string };

export type ToolPage = {
  id: ToolId;
  slug: string;
  name: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  lede: string;
  sample: string;
  steps: string[];
  faq: ToolFaq[];
};

export const tools: ToolPage[] = [
  {
    id: "ai-text-cleaner",
    slug: "chatgpt-text-cleaner",
    name: "ChatGPT text cleaner",
    title: "ChatGPT Text Cleaner: Remove Hidden Characters and Formatting",
    description: "Clean text copied from ChatGPT, Claude or Gemini. Remove hidden characters, Markdown asterisks, curly quotes and em dashes in one pass. Free and private.",
    eyebrow: "Free tool · runs in your browser",
    h1: "Clean text copied from ChatGPT",
    lede: "Paste a chatbot answer and get text that pastes cleanly into email, Word, Google Docs or a CMS. Hidden characters, Markdown symbols, curly quotes and em dashes go in one pass.",
    sample: "## Quick summary\n\nHere’s the **short version**\u200b—the launch moves to Monday.\n\n* Update the deck\n* Email the team",
    steps: [
      "Paste the text you copied from ChatGPT, Claude, Gemini or Copilot.",
      "Pick what to clean: hidden characters, Markdown, curly quotes, dashes.",
      "Copy the cleaned text and paste it where you need it."
    ],
    faq: [
      {
        question: "Does ChatGPT add hidden characters to its text?",
        answer: "Sometimes copied chatbot text carries non-printing characters such as zero-width spaces, no-break spaces or byte order marks. They come from rendering, copying and editors as often as from the model. This tool shows each one it removes."
      },
      {
        question: "Why does pasted ChatGPT text show asterisks and hashes?",
        answer: "Chatbots write in Markdown. The chat window renders **bold** and ## headings, but many email clients, forms and plain text fields show the raw symbols. The Markdown step removes them and keeps the words."
      },
      {
        question: "Will cleaning make text undetectable by AI detectors?",
        answer: "No. This tool fixes formatting. It does not rewrite your words, and statistical watermarks such as SynthID live in word choice, not in characters. Use it to make text paste cleanly, not to misrepresent who wrote it."
      },
      {
        question: "Is my text uploaded anywhere?",
        answer: "No. Cleaning runs in your browser. Analytics records only which tool ran and how many characters changed, never the text."
      }
    ]
  },
  {
    id: "em-dash-remover",
    slug: "em-dash-remover",
    name: "Em dash remover",
    title: "Em Dash Remover: Replace Em Dashes in Text Online",
    description: "Remove em dashes from ChatGPT or any text. Replace each one with a comma or a hyphen, keep number ranges intact, and copy the result. Free, no signup.",
    eyebrow: "Free tool · runs in your browser",
    h1: "Remove em dashes from text",
    lede: "Replace every em dash with a comma, a spaced hyphen or a plain hyphen. Number ranges such as 10–12 become 10-12, and no stray spaces or double commas are left behind.",
    sample: "The update is ready—finally—and it ships today. Pages 10–12 cover the details — read them first.",
    steps: [
      "Paste your text.",
      "Choose what replaces each em dash: a comma, a spaced hyphen or a hyphen.",
      "Copy the result."
    ],
    faq: [
      {
        question: "What is the difference between an em dash, an en dash and a hyphen?",
        answer: "An em dash (—) marks a break in a sentence. An en dash (–) joins ranges such as 10–12. A hyphen (-) joins words such as well-known. Keyboards type the hyphen; word processors and chatbots often produce the other two."
      },
      {
        question: "Why does ChatGPT use so many em dashes?",
        answer: "Language models learned from edited, published writing where em dashes are common, so they use them often. Many people now replace them to match their own style or a house style guide."
      },
      {
        question: "What should replace an em dash?",
        answer: "A comma works for most asides. A spaced hyphen keeps the visual pause. A plain hyphen suits places that only accept ASCII, such as file names, code comments or some forms."
      },
      {
        question: "Does this change anything else in my text?",
        answer: "No. Only em dashes and, if you leave the option on, en dashes change. Words, quotes and other punctuation stay as they are."
      }
    ]
  },
  {
    id: "remove-markdown",
    slug: "remove-markdown",
    name: "Markdown to plain text",
    title: "Remove Markdown: Convert Markdown to Plain Text Online",
    description: "Strip Markdown formatting from text. Remove asterisks, hashes, backticks and link syntax from ChatGPT answers or README files and keep clean plain text.",
    eyebrow: "Free tool · runs in your browser",
    h1: "Convert Markdown to plain text",
    lede: "Remove the **asterisks**, ## hashes, `backticks` and [link](syntax) that show up when you paste a chatbot answer or a README into a plain text field. Words, lists and line breaks stay.",
    sample: "## Next steps\n\n1. Review the **draft** by Friday\n2. Read [the brief](https://example.com/brief)\n\n* Use `npm run check` before pushing\n> Keep it short.",
    steps: [
      "Paste the Markdown.",
      "Choose a bullet style and whether to keep link URLs.",
      "Copy the plain text."
    ],
    faq: [
      {
        question: "What Markdown does this remove?",
        answer: "Headings, bold, italic, strikethrough, inline code, code fences, links, images, blockquotes, task boxes, horizontal rules and table pipes. Code inside fences is kept as plain lines."
      },
      {
        question: "Will it break words with underscores, like snake_case?",
        answer: "No. Underscores and asterisks inside words are left alone. Only paired markers around text are removed."
      },
      {
        question: "What happens to links?",
        answer: "By default a link keeps its label only. Turn on Keep link URLs to get the label followed by the address in brackets."
      },
      {
        question: "What happens to tables?",
        answer: "Separator rows are dropped and each row becomes one line with cells separated by tabs, so it pastes into a spreadsheet as columns."
      }
    ]
  },
  {
    id: "smart-quotes",
    slug: "smart-quotes-to-straight-quotes",
    name: "Smart quotes converter",
    title: "Smart Quotes to Straight Quotes Converter",
    description: "Convert curly quotes and apostrophes to straight quotes online. Fix “ ” ‘ ’ and … for code, CSV, JSON and plain text fields. Free and private.",
    eyebrow: "Free tool · runs in your browser",
    h1: "Convert smart quotes to straight quotes",
    lede: "Turn curly “double” and ‘single’ quotes, apostrophes, primes and the … ellipsis into plain ASCII. Useful before pasting into code, JSON, CSV files, terminals or forms that reject typographic characters.",
    sample: "“It’s ready,” she said. ‘Ship it’… The board is 6′ × 4″.",
    steps: [
      "Paste text with curly quotes.",
      "Choose whether to convert the … ellipsis to three dots.",
      "Copy the straight-quoted text."
    ],
    faq: [
      {
        question: "What are smart quotes?",
        answer: "Smart quotes are the curly typographic quotes (“ ” ‘ ’) that Word, Google Docs, macOS and chatbots insert automatically. Straight quotes (\" ') are the plain characters a keyboard types."
      },
      {
        question: "Why do curly quotes break code?",
        answer: "Programming languages, JSON and shells only accept straight quotes as string delimiters. A curly quote pasted into code is read as an unknown character and causes a syntax error."
      },
      {
        question: "Which characters are converted?",
        answer: "“ ” „ ‟ « » and ″ become \". ‘ ’ ‚ ‛ and ′ become '. The … ellipsis becomes three dots unless you turn that option off."
      }
    ]
  },
  {
    id: "invisible-character-detector",
    slug: "invisible-character-detector",
    name: "Invisible character detector",
    title: "Invisible Character Detector: Find Zero-Width Spaces in Text",
    description: "See exactly where zero-width spaces, joiners, no-break spaces and other invisible Unicode characters sit in your text, then remove them. Free and private.",
    eyebrow: "Free tool · runs in your browser",
    h1: "Find invisible characters in text",
    lede: "Paste text and see every zero-width space, joiner, direction mark, byte order mark and unusual space highlighted in place, with its Unicode name and code point.",
    sample: "Look\u200b closely: this\u00a0sentence has\u200d hidden\u2060 characters\ufeff.",
    steps: [
      "Paste the text you want to check.",
      "Read the highlighted view: each marker shows the character's name.",
      "Remove them and copy the clean text."
    ],
    faq: [
      {
        question: "What is a zero-width space?",
        answer: "U+200B is a Unicode character with no visible width. It allows a line break inside a long word, but when copied it can break searches, passwords, URLs, code and spreadsheet matching."
      },
      {
        question: "Why can't I see these characters in my editor?",
        answer: "They have no glyph, so most editors draw nothing. This detector replaces each one with a labelled marker so you can see where it is."
      },
      {
        question: "What is the difference between an invisible character and a no-break space?",
        answer: "A no-break space (U+00A0) looks like a normal space but stops a line break and fails exact text matches. The detector marks unusual spaces in a separate colour, and removing them turns them into normal spaces."
      },
      {
        question: "Are these characters an AI watermark?",
        answer: "Not by themselves. They appear in text from many sources, including web pages, Word, PDFs and messaging apps. Statistical AI watermarks such as SynthID are not made of characters at all."
      }
    ]
  }
];

export const getTool = (slug: string) => tools.find((tool) => tool.slug === slug);
