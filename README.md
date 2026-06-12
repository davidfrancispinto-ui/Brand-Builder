# Brand Builder

Describe a product and see it imagined across a billboard, a newspaper ad, and a social
media post — with a consistent product look across every shot, and no people in any
image. Image generation is powered by Google's Gemini image model (`gemini-2.5-flash-image`).

## Getting Started

1. Copy `.env.example` to `.env.local` and add your Gemini API key:

   ```bash
   cp .env.example .env.local
   ```

   Get a key from [Google AI Studio](https://aistudio.google.com/apikey) and set
   `GEMINI_API_KEY` in `.env.local`.

2. Install dependencies and run the dev server:

   ```bash
   npm install
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000), describe your product, and click
   "Generate brand kit".

## How it works

1. A clean studio "product shot" is generated from your description.
2. That image is then used as a visual reference when generating the billboard, newspaper
   ad, and social post mockups, so the product looks the same across every medium.
3. Every prompt explicitly instructs the model to avoid including people in the images.

See `lib/gemini.ts` for the image-generation client and `lib/mediums.ts` for the
per-medium prompts.
