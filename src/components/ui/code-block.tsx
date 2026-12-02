"use client";
import React from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { atomDark } from "react-syntax-highlighter/dist/cjs/styles/prism";
import { IconCheck, IconCopy } from "@tabler/icons-react";

type CodeBlockProps = {
  language: string;
  filename: string;
  highlightLines?: number[];
} & (
  | {
      code: string;
      tabs?: never;
    }
  | {
      code?: never;
      tabs: Array<{
        name: string;
        code: string;
        language?: string;
        highlightLines?: number[];
      }>;
    }
);

export const CodeBlock = ({
  language,
  filename,
  code,
  highlightLines = [],
  tabs = [],
}: CodeBlockProps) => {
  const [copyStatus, setCopyStatus] = React.useState<'idle' | 'copied' | 'failed'>('idle');
  const [activeTab, setActiveTab] = React.useState(0);
  const copyTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const tabsExist = tabs.length > 0;

  React.useEffect(() => () => clearTimeout(copyTimer.current), []);

  const copyToClipboard = async () => {
    const textToCopy = tabsExist ? tabs[activeTab].code : code;
    if (!textToCopy) return;
    clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopyStatus('copied');
      copyTimer.current = setTimeout(() => setCopyStatus('idle'), 2000);
    } catch {
      setCopyStatus('failed');
    }
  };

  const activeCode = tabsExist ? tabs[activeTab].code : code;
  const activeLanguage = tabsExist
    ? tabs[activeTab].language || language
    : language;
  const activeHighlightLines = tabsExist
    ? tabs[activeTab].highlightLines || []
    : highlightLines;

  return (
    <div className="relative w-full rounded-lg bg-slate-900 p-4 text-sm">
      <div className="flex flex-col gap-2">
        {tabsExist && (
          <div className="flex  overflow-x-auto">
            {tabs.map((tab, index) => (
              <button
                key={index}
                onClick={() => setActiveTab(index)}
                className={`px-3 !py-2 text-xs transition-colors font-sans ${
                  activeTab === index
                    ? "text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {tab.name}
              </button>
            ))}
          </div>
        )}
        {!tabsExist && filename && (
          <div className="flex justify-between items-center gap-2">
            <div className="min-w-0 wrap-anywhere text-xs text-zinc-400">{filename}</div>
            <button
              type="button"
              aria-label="Copy code"
              onClick={copyToClipboard}
              className="grid size-11 shrink-0 cursor-pointer place-items-center text-zinc-300 hover:text-white"
            >
              {copyStatus === 'copied' ? <IconCheck size={16} /> : <IconCopy size={16} />}
            </button>
          </div>
        )}
        <p role="status" className={copyStatus === 'failed' ? 'text-xs text-zinc-300' : 'sr-only'}>
          {copyStatus === 'copied' && 'Code copied.'}
          {copyStatus === 'failed' && 'Clipboard unavailable. Select and copy the code manually.'}
        </p>
      </div>
      <SyntaxHighlighter
        language={activeLanguage}
        style={atomDark}
        codeTagProps={{ style: { fontFamily: "inherit" } }}
        customStyle={{
          margin: 0,
          padding: 0,
          background: "transparent",
          fontFamily: "var(--font-geist-mono), monospace",
          fontSize: "0.875rem", // text-sm equivalent
        }}
        wrapLines={true}
        showLineNumbers={true}
        lineProps={(lineNumber) => ({
          style: {
            backgroundColor: activeHighlightLines.includes(lineNumber)
              ? "rgba(255,255,255,0.1)"
              : "transparent",
            display: "block",
            width: "100%",
          },
        })}
        PreTag="div"
      >
        {String(activeCode)}
      </SyntaxHighlighter>
    </div>
  );
};
