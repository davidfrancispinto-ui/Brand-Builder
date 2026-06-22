"use client";

import { useState } from "react";

interface MediumResult {
  id: string;
  label: string;
  image: string;
}

interface GenerateResponse {
  hero: string;
  mediums: MediumResult[];
}

export default function Home() {
  const [description, setDescription] = useState("");
  const [brandName, setBrandName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GenerateResponse | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!description.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, brandName }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setResult(data as GenerateResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50 dark:bg-black">
      <main className="flex w-full max-w-5xl flex-1 flex-col gap-10 px-6 py-12 sm:py-20">
        <header className="flex flex-col gap-2 text-center sm:text-left">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
            Brand Builder
          </h1>
          <p className="max-w-2xl text-base text-zinc-600 dark:text-zinc-400">
            Describe a product and see it brought to life across a billboard, a newspaper
            ad, and a social media post &mdash; with a consistent look in every shot, and
            no people in the images.
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Looking to triage a recurring support issue instead?{" "}
            <a href="/triage" className="font-medium underline hover:text-zinc-900 dark:hover:text-zinc-100">
              Try Issue Triage
            </a>
            .
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="flex flex-col gap-2">
            <label htmlFor="description" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Product description
            </label>
            <textarea
              id="description"
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. A matte black ceramic pour-over coffee maker with a wooden handle and minimalist design"
              className="w-full resize-none rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="brandName" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Brand name <span className="text-zinc-400">(optional)</span>
            </label>
            <input
              id="brandName"
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="e.g. Pourform"
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex items-center justify-center rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            {loading ? "Generating..." : "Generate brand kit"}
          </button>

          {loading && (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              This can take up to a minute &mdash; generating a product shot plus three
              ad mockups.
            </p>
          )}

          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          )}
        </form>

        {result && (
          <section className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                Product shot
              </h2>
              <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={result.hero}
                  alt="Generated product shot"
                  className="w-full max-w-md object-contain"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                Across mediums
              </h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {result.mediums.map((medium) => (
                  <div
                    key={medium.id}
                    className="flex flex-col gap-2 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={medium.image}
                      alt={medium.label}
                      className="aspect-square w-full object-cover"
                    />
                    <div className="px-3 pb-3">
                      <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                        {medium.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
