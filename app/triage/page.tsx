"use client";

import { useMemo, useState } from "react";

interface DecisionTreeNode {
  id: string;
  question?: string;
  yesNext?: string;
  noNext?: string;
  resolution?: string;
  ticketNote?: string;
}

interface DecisionTree {
  rootId: string;
  nodes: DecisionTreeNode[];
}

interface HistoryStep {
  node: DecisionTreeNode;
  answer: "yes" | "no";
}

export default function TriagePage() {
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tree, setTree] = useState<DecisionTree | null>(null);
  const [currentNodeId, setCurrentNodeId] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryStep[]>([]);
  const [copied, setCopied] = useState(false);

  const nodesById = useMemo(() => {
    const map = new Map<string, DecisionTreeNode>();
    tree?.nodes.forEach((node) => map.set(node.id, node));
    return map;
  }, [tree]);

  const currentNode = currentNodeId ? nodesById.get(currentNodeId) ?? null : null;
  const isLeaf = !!currentNode && !currentNode.question;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!summary.trim()) return;

    setLoading(true);
    setError(null);
    setTree(null);
    setCurrentNodeId(null);
    setHistory([]);
    setCopied(false);

    try {
      const res = await fetch("/api/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ summary }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      const receivedTree = data.tree as DecisionTree;
      setTree(receivedTree);
      setCurrentNodeId(receivedTree.rootId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function handleAnswer(answer: "yes" | "no") {
    if (!currentNode) return;
    const nextId = answer === "yes" ? currentNode.yesNext : currentNode.noNext;
    if (!nextId) return;
    setHistory((prev) => [...prev, { node: currentNode, answer }]);
    setCurrentNodeId(nextId);
    setCopied(false);
  }

  function handleBack() {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setCurrentNodeId(last.node.id);
      setCopied(false);
      return prev.slice(0, -1);
    });
  }

  function handleRestart() {
    if (!tree) return;
    setHistory([]);
    setCurrentNodeId(tree.rootId);
    setCopied(false);
  }

  async function handleCopy() {
    if (!currentNode?.ticketNote) return;
    await navigator.clipboard.writeText(currentNode.ticketNote);
    setCopied(true);
  }

  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50 dark:bg-black">
      <main className="flex w-full max-w-3xl flex-1 flex-col gap-10 px-6 py-12 sm:py-20">
        <header className="flex flex-col gap-2 text-center sm:text-left">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl">
            Issue Triage
          </h1>
          <p className="max-w-2xl text-base text-zinc-600 dark:text-zinc-400">
            Describe a problem and walk through a short yes/no decision tree to land on a
            recommended resolution and a copy-paste ticket note.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="flex flex-col gap-2">
            <label htmlFor="summary" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Problem summary
            </label>
            <textarea
              id="summary"
              required
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="e.g. Customer says their order shows as delivered but they never received the package"
              className="w-full resize-none rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 inline-flex items-center justify-center rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            {loading ? "Building decision tree..." : "Start walkthrough"}
          </button>

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        </form>

        {currentNode && (
          <section className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            {history.length > 0 && (
              <ol className="flex flex-wrap gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                {history.map((step, i) => (
                  <li key={step.node.id} className="flex items-center gap-1">
                    <span>
                      {step.node.question} &rarr;{" "}
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">
                        {step.answer === "yes" ? "Yes" : "No"}
                      </span>
                    </span>
                    {i < history.length - 1 && <span className="px-1">|</span>}
                  </li>
                ))}
              </ol>
            )}

            {!isLeaf ? (
              <div className="flex flex-col gap-4">
                <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  {currentNode.question}
                </h2>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleAnswer("yes")}
                    className="inline-flex flex-1 items-center justify-center rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => handleAnswer("no")}
                    className="inline-flex flex-1 items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  >
                    No
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                  <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                    Recommended resolution
                  </h2>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">
                    {currentNode.resolution}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                      Ticket note
                    </h3>
                    <button
                      onClick={handleCopy}
                      className="text-xs font-medium text-zinc-600 underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                    >
                      {copied ? "Copied!" : "Copy to clipboard"}
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
                    {currentNode.ticketNote}
                  </pre>
                </div>
              </div>
            )}

            <div className="flex gap-4 pt-2 text-sm">
              {history.length > 0 && (
                <button
                  onClick={handleBack}
                  className="text-zinc-600 underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                >
                  Back
                </button>
              )}
              <button
                onClick={handleRestart}
                className="text-zinc-600 underline hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Restart
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
