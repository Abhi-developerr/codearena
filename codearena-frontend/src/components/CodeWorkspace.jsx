
import { useEffect, useState } from "react";
import Editor from "@monaco-editor/react";
import {
  Send,
  RotateCcw,
  ChevronDown,
  FileCode2,
  Terminal,
  LoaderCircle,
  Sparkles,
} from "lucide-react";

import { submissionService } from "../services/submissionService";
import { problemService } from "../services/problemService";
import useSubmissionPolling from "../hooks/useSubmissionPolling";
import SubmissionResult from "./SubmissionResult";
import { LANGUAGES, getLanguageConfig } from "../constants/languages";

function ProblemDescription({ problem }) {
  if (!problem) {
    return (
      <div className="p-6 text-sm text-arena-muted">
        Problem details are unavailable.
      </div>
    );
  }

  const difficultyStyles = {
    EASY: "bg-green-500/10 text-green-400",
    MEDIUM: "bg-yellow-500/10 text-yellow-400",
    HARD: "bg-red-500/10 text-red-400",
  };

  return (
    <div className="space-y-6 overflow-y-auto p-6">
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <span className="text-sm text-arena-muted">
            Problem #{problem.id}
          </span>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              difficultyStyles[problem.difficulty] ||
              "bg-slate-500/10 text-slate-400"
            }`}
          >
            {problem.difficulty || "UNKNOWN"}
          </span>
        </div>

        <h1 className="text-2xl font-bold text-white">
          {problem.title}
        </h1>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Description</h2>
        <p className="whitespace-pre-wrap leading-7 text-slate-300">
          {problem.description || "No description available."}
        </p>
      </section>

      {problem.inputFormat && (
        <section>
          <h2 className="mb-2 text-lg font-semibold">Input Format</h2>
          <pre className="whitespace-pre-wrap rounded-lg border border-arena-border bg-arena-panel p-4 text-sm text-slate-300">
            {problem.inputFormat}
          </pre>
        </section>
      )}

      {problem.outputFormat && (
        <section>
          <h2 className="mb-2 text-lg font-semibold">Output Format</h2>
          <pre className="whitespace-pre-wrap rounded-lg border border-arena-border bg-arena-panel p-4 text-sm text-slate-300">
            {problem.outputFormat}
          </pre>
        </section>
      )}

      {problem.constraints && (
        <section>
          <h2 className="mb-2 text-lg font-semibold">Constraints</h2>
          <pre className="whitespace-pre-wrap rounded-lg border border-arena-border bg-arena-panel p-4 text-sm text-slate-300">
            {problem.constraints}
          </pre>
        </section>
      )}
    </div>
  );
}

function draftKey(problemId, language) {
  return `codearena.draft.${problemId}.${language}`;
}

export default function CodeWorkspace({ problemId, problem }) {
  const [language, setLanguage] = useState(LANGUAGES[0].value);
  const [code, setCode] = useState(() => {
    const config = LANGUAGES[0];
    return (
      localStorage.getItem(draftKey(problemId, config.value)) ??
      config.defaultCode
    );
  });
  const [activeTab, setActiveTab] = useState("description");
  const [bottomTab, setBottomTab] = useState("samples");
  const [customInput, setCustomInput] = useState("");
  const [samples, setSamples] = useState([]);
  const [samplesLoading, setSamplesLoading] = useState(true);
  const [samplesError, setSamplesError] = useState("");
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [aiError, setAiError] = useState("");
  const [aiAction, setAiAction] = useState("");

  const [submissionId, setSubmissionId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const {
    submission,
    loading: polling,
    error: pollingError,
  } = useSubmissionPolling(submissionId);

  const languageConfig = getLanguageConfig(language);

  useEffect(() => {
    localStorage.setItem(draftKey(problemId, language), code);
  }, [code, language, problemId]);

  useEffect(() => {
    let cancelled = false;

    async function loadSamples() {
      setSamplesLoading(true);
      setSamplesError("");

      try {
        const result = await problemService.getSampleTestCases(problemId);
        if (cancelled) return;

        setSamples(Array.isArray(result) ? result : []);
        setCustomInput(result?.[0]?.input ?? "");
      } catch (error) {
        if (cancelled) return;

        setSamplesError(
          error.response?.data?.message ||
            "Sample test cases load nahi ho sake."
        );
      } finally {
        if (!cancelled) setSamplesLoading(false);
      }
    }

    loadSamples();
    return () => {
      cancelled = true;
    };
  }, [problemId]);

  function handleReset() {
    setCode(languageConfig.defaultCode);
    setSubmitError("");
    setSubmissionId(null);
    setBottomTab("samples");
    localStorage.removeItem(draftKey(problemId, language));
  }

  function handleLanguageChange(nextLanguage) {
    setLanguage(nextLanguage);
    setCode(
      localStorage.getItem(draftKey(problemId, nextLanguage)) ??
        getLanguageConfig(nextLanguage).defaultCode
    );
  }

  async function handleAiCoach(action) {
    if (aiAction) return;
    if (action === "REVIEW" && code.trim().length === 0) {
      setAiError("Add some code before requesting a review.");
      return;
    }
    if (["REVIEW", "EDGE_CASES"].includes(action) && code.length > 12000) {
      setAiError("AI code assistance is limited to 12,000 code characters.");
      return;
    }

    setAiAction(action);
    setAiError("");
    setAiResponse("");
    try {
      const result = await problemService.askAiCoach(problemId, {
        action,
        language,
        code: ["REVIEW", "EDGE_CASES"].includes(action) ? code : "",
        question: aiQuestion,
      });
      setAiResponse(result.response);
    } catch (error) {
      setAiError(
        error.response?.data?.message || "AI Coach is temporarily unavailable."
      );
    } finally {
      setAiAction("");
    }
  }

  async function handleSubmit() {
    if (submitting) return;

    if (!problemId) {
      setSubmitError(
        "Problem ID missing hai. App.jsx se actual problemId pass karo."
      );
      setBottomTab("output");
      return;
    }

    if (!code.trim()) {
      setSubmitError("Source code empty nahi ho sakta.");
      setBottomTab("output");
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    setSubmissionId(null);
    setBottomTab("output");

    try {
      const result = await submissionService.submit({
        problemId,
        language: language.toUpperCase(),
        sourceCode: code,
      });

      if (result?.id == null) {
        throw new Error(
          "Submission create hui, lekin response mein submission ID nahi mili."
        );
      }

      setSubmissionId(result.id);
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
          error.message ||
          "Submission create nahi ho saka."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const resultError = submitError || pollingError;

  return (
    <div className="flex min-h-[620px] flex-col bg-arena-bg lg:h-[calc(100vh-112px)]">
      {/* Header */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-arena-border px-4">
        <div className="flex items-center gap-3">
          <FileCode2 size={18} className="text-green-400" />

          <span className="text-sm font-medium text-white">
            {problem?.title || `Problem #${problemId}`}
          </span>

          <span className="rounded bg-white/5 px-2 py-1 text-xs text-arena-muted">
            Draft saved automatically
          </span>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-2 rounded-lg border border-arena-border px-3 py-2 text-xs text-gray-300 hover:bg-white/5"
        >
          <RotateCcw size={14} />
          Reset
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col gap-2 p-2 lg:flex-row">
        {/* Problem description */}
        <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-arena-border bg-arena-panel lg:w-1/2">
          <div className="flex border-b border-arena-border">
            <button
              type="button"
              onClick={() => setActiveTab("description")}
              className={`px-4 py-3 text-sm ${
                activeTab === "description"
                  ? "border-b-2 border-green-400 text-white"
                  : "text-gray-400"
              }`}
            >
              Description
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("examples")}
              className={`px-4 py-3 text-sm ${
                activeTab === "examples"
                  ? "border-b-2 border-green-400 text-white"
                  : "text-gray-400"
              }`}
            >
              Samples
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("ai")}
              className={`flex items-center gap-1.5 px-4 py-3 text-sm ${
                activeTab === "ai"
                  ? "border-b-2 border-green-400 text-white"
                  : "text-gray-400"
              }`}
            >
              <Sparkles size={14} />
              AI Coach
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {activeTab === "description" ? (
              <ProblemDescription problem={problem} />
            ) : activeTab === "ai" ? (
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-white">Learn with AI Coach</h2>
                  <p className="mt-1 text-xs leading-5 text-arena-muted">
                    Get a hint, understand an approach, review your code, or find
                    edge cases to test. AI suggestions may be inaccurate.
                  </p>
                </div>

                <label className="block text-xs text-gray-400" htmlFor="ai-question">
                  Optional question
                </label>
                <textarea
                  id="ai-question"
                  value={aiQuestion}
                  onChange={(event) => setAiQuestion(event.target.value.slice(0, 500))}
                  maxLength={500}
                  placeholder="What part would you like help understanding?"
                  className="min-h-24 w-full resize-y rounded-lg border border-arena-border bg-arena-bg p-3 text-sm text-gray-200 outline-none focus:border-green-500"
                />
                <p className="text-right text-xs text-arena-muted">
                  {aiQuestion.length}/500
                </p>

                <div className="flex flex-wrap gap-2">
                  {[
                    ["HINT", "Get a hint"],
                    ["EXPLAIN", "Explain approach"],
                    ["REVIEW", "Review my code"],
                    ["EDGE_CASES", "Find edge cases"],
                  ].map(([action, label]) => (
                    <button
                      key={action}
                      type="button"
                      onClick={() => handleAiCoach(action)}
                      disabled={Boolean(aiAction)}
                      className="flex items-center gap-2 rounded-lg border border-arena-border px-3 py-2 text-xs text-gray-200 hover:border-green-400/50 hover:text-white disabled:opacity-50"
                    >
                      {aiAction === action ? (
                        <LoaderCircle size={14} className="animate-spin" />
                      ) : (
                        <Sparkles size={14} className="text-green-400" />
                      )}
                      {label}
                    </button>
                  ))}
                </div>
                {aiError && (
                  <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                    {aiError}
                  </p>
                )}
                {aiResponse && (
                  <div className="whitespace-pre-wrap rounded-lg border border-arena-border bg-arena-bg p-4 text-sm leading-6 text-slate-200">
                    {aiResponse}
                  </div>
                )}
                {!aiResponse && !aiError && (
                  <p className="text-xs text-arena-muted">
                    AI responses can be inaccurate. Verify suggestions with your own reasoning and the judge.
                  </p>
                )}
              </div>
            ) : samplesLoading ? (
              <div className="flex items-center gap-2 text-sm text-arena-muted">
                <LoaderCircle size={16} className="animate-spin" />
                Loading sample cases...
              </div>
            ) : samplesError ? (
              <p role="alert" className="text-sm text-red-300">{samplesError}</p>
            ) : samples.length === 0 ? (
              <p className="text-sm text-arena-muted">No sample cases available for this problem.</p>
            ) : (
              <div className="space-y-5">
                {samples.map((sample, index) => (
                  <div key={sample.id ?? index}>
                    <h3 className="mb-2 text-sm font-semibold text-white">
                      Example {index + 1}
                    </h3>
                    <div className="space-y-2 rounded-lg border border-arena-border bg-arena-bg p-3 text-xs">
                      <p className="text-arena-muted">Input</p>
                      <pre className="whitespace-pre-wrap break-words text-slate-200">{sample.input}</pre>
                      <p className="pt-1 text-arena-muted">Expected output</p>
                      <pre className="whitespace-pre-wrap break-words text-slate-200">{sample.expectedOutput}</pre>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Editor and output */}
        <section className="flex min-h-[350px] flex-1 flex-col overflow-hidden rounded-xl border border-arena-border bg-arena-panel lg:w-1/2">
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-arena-border px-4">
            <div className="flex items-center gap-2 text-sm text-white">
              <FileCode2 size={16} className="text-blue-400" />
              <span>Solution</span>
            </div>

            <label className="flex items-center gap-2 rounded-md border border-arena-border px-2 py-1.5">
              <select
                value={language}
                onChange={(event) => handleLanguageChange(event.target.value)}
                className="bg-transparent text-xs text-gray-200 outline-none"
              >
                {LANGUAGES.map((option) => (
                  <option key={option.value} value={option.value} className="bg-gray-900">
                    {option.label}
                  </option>
                ))}
              </select>

              <ChevronDown size={13} className="text-gray-400" />
            </label>
          </div>

          <div className="min-h-[250px] flex-1">
            <Editor
              height="100%"
              language={languageConfig.editorLanguage}
              theme="vs-dark"
              value={code}
              onChange={(value) => setCode(value ?? "")}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: "JetBrains Mono, monospace",
                lineNumbers: "on",
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 4,
                padding: { top: 16 },
                wordWrap: "on",
              }}
            />
          </div>

          {/* Bottom tabs */}
          <div className="flex h-12 shrink-0 items-center gap-2 border-y border-arena-border px-3">
            <Terminal size={16} className="text-gray-400" />

            <button
              type="button"
              onClick={() => setBottomTab("samples")}
              className={`px-2 py-3 text-xs ${
                bottomTab === "samples"
                  ? "text-white"
                  : "text-gray-400"
              }`}
            >
              Samples
            </button>

            <button
              type="button"
              onClick={() => setBottomTab("output")}
              className={`px-2 py-3 text-xs ${
                bottomTab === "output"
                  ? "text-white"
                  : "text-gray-400"
              }`}
            >
              Output
            </button>
          </div>

          {/* Bottom panel */}
          <div className="min-h-[130px] flex-1 overflow-y-auto p-4">
            {bottomTab === "samples" ? (
              <div className="space-y-3">
                {samplesLoading ? (
                  <p className="text-xs text-arena-muted">Loading public sample inputs...</p>
                ) : samplesError ? (
                  <p role="alert" className="text-xs text-red-300">{samplesError}</p>
                ) : samples.length > 0 ? (
                  <>
                    <label className="block text-xs text-gray-400" htmlFor="sample-input">
                      Public sample input (read only)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {samples.map((sample, index) => (
                        <button
                          key={sample.id ?? index}
                          type="button"
                          onClick={() => setCustomInput(sample.input ?? "")}
                          className={`rounded-md border px-2.5 py-1.5 text-xs ${
                            customInput === sample.input
                              ? "border-green-400/50 bg-green-400/10 text-green-300"
                              : "border-arena-border text-arena-muted hover:text-white"
                          }`}
                        >
                          Case {index + 1}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-arena-muted">No public sample input is available.</p>
                )}

                <textarea
                  id="sample-input"
                  value={customInput}
                  readOnly
                  className="min-h-20 w-full resize-y rounded-lg border border-arena-border bg-arena-bg p-3 font-mono text-xs text-gray-200 outline-none focus:border-green-500 read-only:opacity-60"
                  spellCheck={false}
                />
              </div>
            ) : (
              <SubmissionResult
                submission={submission}
                loading={submitting || polling}
                error={resultError}
              />
            )}
          </div>

          {/* Actions */}
          <div className="flex shrink-0 items-center justify-between border-t border-arena-border p-3">
            <span className="text-xs text-gray-500">
              {submitting
                ? "Sending submission..."
                : polling
                  ? "Judge processing..."
                  : submission
                    ? "Result received"
                    : "Ready to submit"}
            </span>

            <div className="flex gap-2">
              <button
                type="button"
                disabled
                aria-describedby="run-unavailable-help"
                title="This backend does not provide a separate run endpoint. Submit your solution to run it against the judge."
                className="flex cursor-not-allowed items-center gap-2 rounded-lg border border-arena-border px-3 py-2 text-sm text-gray-500"
              >
                <Terminal size={15} />
                Run unavailable
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting || code.length > 50000}
                className="flex items-center gap-2 rounded-lg bg-green-500 px-3 py-2 text-sm font-semibold text-gray-950 hover:bg-green-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={15} />
                {submitting ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
          <p id="run-unavailable-help" className="px-3 pb-3 text-right text-xs text-arena-muted">
            Submit runs your solution against the judge.
          </p>
          {code.length > 45000 && (
            <p className={`px-4 pb-3 text-right text-xs ${code.length > 50000 ? "text-red-300" : "text-arena-muted"}`}>
              {code.length.toLocaleString()} / 50,000 characters
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
