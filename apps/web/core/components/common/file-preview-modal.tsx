/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import React, { useEffect, useRef, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { useTheme } from "next-themes";
import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import c from "highlight.js/lib/languages/c";
import cpp from "highlight.js/lib/languages/cpp";
import csharp from "highlight.js/lib/languages/csharp";
import css from "highlight.js/lib/languages/css";
import go from "highlight.js/lib/languages/go";
import java from "highlight.js/lib/languages/java";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import markdown from "highlight.js/lib/languages/markdown";
import php from "highlight.js/lib/languages/php";
import python from "highlight.js/lib/languages/python";
import ruby from "highlight.js/lib/languages/ruby";
import rust from "highlight.js/lib/languages/rust";
import sql from "highlight.js/lib/languages/sql";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import yaml from "highlight.js/lib/languages/yaml";
import {
  X,
  Download,
  ExternalLink,
  FileText,
  ImageIcon,
  FileCode,
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
// ui
import { Tooltip } from "@plane/ui";
// utils
import { cn, convertBytesToSize } from "@plane/utils";

hljs.registerLanguage("bash", bash);
hljs.registerLanguage("c", c);
hljs.registerLanguage("cpp", cpp);
hljs.registerLanguage("csharp", csharp);
hljs.registerLanguage("css", css);
hljs.registerLanguage("go", go);
hljs.registerLanguage("java", java);
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("json", json);
hljs.registerLanguage("markdown", markdown);
hljs.registerLanguage("php", php);
hljs.registerLanguage("python", python);
hljs.registerLanguage("ruby", ruby);
hljs.registerLanguage("rust", rust);
hljs.registerLanguage("sql", sql);
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("xml", xml);
hljs.registerLanguage("yaml", yaml);

const CODE_EXTENSIONS = [
  "js",
  "ts",
  "tsx",
  "jsx",
  "py",
  "java",
  "rb",
  "go",
  "rs",
  "c",
  "cpp",
  "h",
  "cs",
  "php",
  "html",
  "css",
  "json",
  "md",
  "txt",
  "sh",
  "sql",
  "yaml",
  "yml",
  "xml",
] as const;

const WORD_EXTENSIONS = ["docx"] as const;
const SPREADSHEET_EXTENSIONS = ["xls", "xlsx"] as const;
const SLIDE_EXTENSIONS = ["ppt", "pptx"] as const;
const ARCHIVE_EXTENSIONS = ["zip", "rar", "7z"] as const;

const HIGHLIGHT_LANGUAGE_MAP: Record<string, string> = {
  c: "c",
  cpp: "cpp",
  cs: "csharp",
  css: "css",
  go: "go",
  h: "cpp",
  html: "xml",
  java: "java",
  js: "javascript",
  json: "json",
  md: "markdown",
  php: "php",
  py: "python",
  rb: "ruby",
  rs: "rust",
  sh: "bash",
  sql: "sql",
  ts: "typescript",
  tsx: "typescript",
  jsx: "javascript",
  xml: "xml",
  yaml: "yaml",
  yml: "yaml",
};

const escapeHtml = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const highlightCodeLine = (line: string, extension: string | undefined): string => {
  if (!line) return "&nbsp;";

  const language = extension ? HIGHLIGHT_LANGUAGE_MAP[extension] : undefined;

  try {
    if (language) {
      return hljs.highlight(line, { ignoreIllegals: true, language }).value || escapeHtml(line);
    }

    return hljs.highlightAuto(line).value || escapeHtml(line);
  } catch (_error) {
    return escapeHtml(line);
  }
};

const renderPreviewLine = (line: string, extension: string | undefined): string => highlightCodeLine(line, extension);

const getPreviewHighlightStyles = (isDarkMode: boolean) => `
  .file-preview-syntax .hljs {
    background: transparent !important;
    color: ${isDarkMode ? "#e6edf3" : "#1f2328"} !important;
  }

  .file-preview-syntax .hljs-comment,
  .file-preview-syntax .hljs-quote {
    color: ${isDarkMode ? "#8b949e" : "#6e7781"} !important;
    font-style: italic;
  }

  .file-preview-syntax .hljs-keyword,
  .file-preview-syntax .hljs-doctag,
  .file-preview-syntax .hljs-meta .hljs-keyword,
  .file-preview-syntax .hljs-template-tag,
  .file-preview-syntax .hljs-type,
  .file-preview-syntax .hljs-variable.language_ {
    color: ${isDarkMode ? "#ff7b72" : "#cf222e"} !important;
  }

  .file-preview-syntax .hljs-title,
  .file-preview-syntax .hljs-title.function_,
  .file-preview-syntax .hljs-title.class_,
  .file-preview-syntax .hljs-section {
    color: ${isDarkMode ? "#d2a8ff" : "#8250df"} !important;
    font-weight: 600;
  }

  .file-preview-syntax .hljs-attr,
  .file-preview-syntax .hljs-attribute,
  .file-preview-syntax .hljs-literal,
  .file-preview-syntax .hljs-number,
  .file-preview-syntax .hljs-operator {
    color: ${isDarkMode ? "#79c0ff" : "#0550ae"} !important;
  }

  .file-preview-syntax .hljs-string,
  .file-preview-syntax .hljs-meta .hljs-string,
  .file-preview-syntax .hljs-regexp {
    color: ${isDarkMode ? "#a5d6ff" : "#0a3069"} !important;
  }

  .file-preview-syntax .hljs-built_in,
  .file-preview-syntax .hljs-symbol,
  .file-preview-syntax .hljs-bullet {
    color: ${isDarkMode ? "#ffa657" : "#bc4c00"} !important;
  }

  .file-preview-syntax .hljs-name,
  .file-preview-syntax .hljs-selector-tag,
  .file-preview-syntax .hljs-selector-pseudo {
    color: ${isDarkMode ? "#7ee787" : "#116329"} !important;
  }

  .file-preview-syntax .hljs-strong {
    font-weight: 700;
  }

  .file-preview-syntax .hljs-emphasis {
    font-style: italic;
  }

  .file-preview-syntax .hljs-addition {
    color: ${isDarkMode ? "#7ee787" : "#116329"} !important;
  }

  .file-preview-syntax .hljs-deletion {
    color: ${isDarkMode ? "#ffa198" : "#cf222e"} !important;
  }

  .file-preview-docx .docx-wrapper {
    background: transparent !important;
    padding: 0 !important;
  }

  .file-preview-docx .docx {
    margin: 0 auto !important;
    box-shadow: none !important;
    background: ${isDarkMode ? "#111827" : "#ffffff"} !important;
    color: ${isDarkMode ? "#e5e7eb" : "#111827"} !important;
  }

  .file-preview-docx .docx * {
    color: inherit;
  }

  .file-preview-docx .docx table {
    border-color: ${isDarkMode ? "#374151" : "#d1d5db"} !important;
  }

  .file-preview-docx-html {
    color: ${isDarkMode ? "#e5e7eb" : "#111827"};
  }

  .file-preview-docx-html :where(p, li) {
    line-height: 1.7;
  }

  .file-preview-docx-html :where(h1, h2, h3, h4, h5, h6) {
    color: ${isDarkMode ? "#f8fafc" : "#0f172a"};
    font-weight: 700;
    line-height: 1.3;
    margin: 1.4em 0 0.6em;
  }

  .file-preview-docx-html :where(h1) {
    font-size: 1.75rem;
  }

  .file-preview-docx-html :where(h2) {
    font-size: 1.5rem;
  }

  .file-preview-docx-html :where(h3) {
    font-size: 1.25rem;
  }

  .file-preview-docx-html :where(p, ul, ol, table, blockquote) {
    margin: 0 0 1rem;
  }

  .file-preview-docx-html :where(ul, ol) {
    padding-left: 1.5rem;
  }

  .file-preview-docx-html :where(strong, b) {
    font-weight: 700;
  }

  .file-preview-docx-html :where(em, i) {
    font-style: italic;
  }

  .file-preview-docx-html :where(a) {
    color: ${isDarkMode ? "#93c5fd" : "#2563eb"};
    text-decoration: underline;
  }

  .file-preview-docx-html :where(table) {
    width: 100%;
    border-collapse: collapse;
  }

  .file-preview-docx-html :where(th, td) {
    border: 1px solid ${isDarkMode ? "#334155" : "#dbe4ee"};
    padding: 0.625rem 0.75rem;
    vertical-align: top;
  }

  .file-preview-docx-html :where(blockquote) {
    border-left: 3px solid ${isDarkMode ? "#334155" : "#cbd5e1"};
    margin-left: 0;
    padding-left: 1rem;
  }
`;

type TFilePreviewData = {
  downloadSrc?: string;
  src: string;
  name: string;
  size?: number;
};

type TSpreadsheetSheet = {
  name: string;
  rows: string[][];
};

type TSpreadsheetColumn = {
  key: string;
  label: string;
};

type TSpreadsheetCell = {
  key: string;
  value: string;
};

type TSpreadsheetRow = {
  cells: TSpreadsheetCell[];
  key: string;
  rowNumber: number;
};

type TCodeLine = {
  key: string;
  line: string;
  lineNumber: number;
};

type TMammothModule = {
  convertToHtml: (
    input: {
      arrayBuffer: ArrayBuffer;
    },
    options?: {
      includeDefaultStyleMap?: boolean;
      includeEmbeddedStyleMap?: boolean;
      styleMap?: string[];
    }
  ) => Promise<{
    messages?: Array<{
      message: string;
      type: string;
    }>;
    value: string;
  }>;
};

type TXlsxModule = {
  read: (
    data: ArrayBuffer,
    options?: Record<string, unknown>
  ) => {
    SheetNames: string[];
    Sheets: Record<string, unknown>;
  };
  utils: {
    sheet_to_json: (sheet: unknown, options?: Record<string, unknown>) => unknown[][];
  };
};

const getFileExtensionFromValue = (value?: string | null) => {
  if (!value) return undefined;

  const sanitizedValue = value.split("?")[0]?.split("#")[0] ?? value;
  const fileName = sanitizedValue.split("/").pop() ?? sanitizedValue;
  const extension = fileName.split(".").pop()?.toLowerCase();

  if (!extension || extension === fileName.toLowerCase()) return undefined;
  return extension;
};

const getPreviewExtension = (data: TFilePreviewData) =>
  getFileExtensionFromValue(data.name) ||
  getFileExtensionFromValue(data.downloadSrc) ||
  getFileExtensionFromValue(data.src);

const isCodeExtension = (extension: string | undefined): extension is (typeof CODE_EXTENSIONS)[number] =>
  CODE_EXTENSIONS.includes((extension || "") as (typeof CODE_EXTENSIONS)[number]);

const isWordExtension = (extension: string | undefined): extension is (typeof WORD_EXTENSIONS)[number] =>
  WORD_EXTENSIONS.includes((extension || "") as (typeof WORD_EXTENSIONS)[number]);

const isSpreadsheetExtension = (extension: string | undefined): extension is (typeof SPREADSHEET_EXTENSIONS)[number] =>
  SPREADSHEET_EXTENSIONS.includes((extension || "") as (typeof SPREADSHEET_EXTENSIONS)[number]);

const isSlideExtension = (extension: string | undefined): extension is (typeof SLIDE_EXTENSIONS)[number] =>
  SLIDE_EXTENSIONS.includes((extension || "") as (typeof SLIDE_EXTENSIONS)[number]);

const isArchiveExtension = (extension: string | undefined): extension is (typeof ARCHIVE_EXTENSIONS)[number] =>
  ARCHIVE_EXTENSIONS.includes((extension || "") as (typeof ARCHIVE_EXTENSIONS)[number]);

const normalizeSpreadsheetRows = (rows: unknown[][]): string[][] => {
  const normalizedRows = rows.map((row) =>
    Array.isArray(row)
      ? row.map((cell) => {
          if (cell === null || cell === undefined) return "";
          return typeof cell === "string" ? cell : String(cell);
        })
      : []
  );

  const columnCount = normalizedRows.reduce((max, row) => Math.max(max, row.length), 0);
  return normalizedRows.map((row) => row.concat(Array(Math.max(columnCount - row.length, 0)).fill("")));
};

const getSpreadsheetColumnLabel = (index: number) => {
  let label = "";
  let current = index + 1;

  while (current > 0) {
    const remainder = (current - 1) % 26;
    label = String.fromCharCode(65 + remainder) + label;
    current = Math.floor((current - 1) / 26);
  }

  return label;
};

const createPreviewKey = (prefix: string, value: string) =>
  `${prefix}-${value.slice(0, 120).replaceAll(/\s+/g, " ").trim() || "empty"}`;

const getSpreadsheetColumns = (sheet: TSpreadsheetSheet | null): TSpreadsheetColumn[] => {
  if (!sheet) return [];

  const columnCount = sheet.rows[0]?.length ?? 0;

  return Array.from({ length: columnCount }, (_, index) => {
    const label = getSpreadsheetColumnLabel(index);
    const sample = sheet.rows.map((row) => row[index] ?? "").find((cellValue) => cellValue.trim().length > 0);

    return {
      key: createPreviewKey(`${sheet.name}-column-${label}`, sample ?? ""),
      label,
    };
  });
};

const getSpreadsheetRows = (sheet: TSpreadsheetSheet | null): TSpreadsheetRow[] => {
  if (!sheet) return [];

  return sheet.rows.map((row, rowIndex) => {
    const rowNumber = rowIndex + 1;

    return {
      cells: row.map((cell, cellIndex) => ({
        key: createPreviewKey(`${sheet.name}-r${rowNumber}-c${cellIndex + 1}`, cell),
        value: cell,
      })),
      key: createPreviewKey(`${sheet.name}-row-${rowNumber}`, row.join("|")),
      rowNumber,
    };
  });
};

const getCodeLines = (content: string): TCodeLine[] =>
  content.split("\n").map((line, index) => ({
    key: createPreviewKey(`line-${index + 1}`, line),
    line,
    lineNumber: index + 1,
  }));

export const FilePreviewModal: React.FC = () => {
  const { resolvedTheme } = useTheme();
  const sheetTabsRef = useRef<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [data, setData] = useState<TFilePreviewData | null>(null);
  const [content, setContent] = useState<string | null>(null);
  const [docxHtml, setDocxHtml] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [resolvedPreviewSrc, setResolvedPreviewSrc] = useState<string | null>(null);
  const [spreadsheetSheets, setSpreadsheetSheets] = useState<TSpreadsheetSheet[]>([]);
  const [selectedSheetIndex, setSelectedSheetIndex] = useState(0);

  useEffect(() => {
    const handleOpen = (e: CustomEvent<TFilePreviewData>) => {
      setData(e.detail);
      setIsOpen(true);
    };

    window.addEventListener("open-file-preview", handleOpen as EventListener);
    return () => window.removeEventListener("open-file-preview", handleOpen as EventListener);
  }, []);

  useEffect(() => {
    if (!isOpen || !data) return;

    const extension = getPreviewExtension(data);
    let isCancelled = false;

    setContent(null);
    setDocxHtml(null);
    setPreviewError(null);
    setSpreadsheetSheets([]);
    setSelectedSheetIndex(0);

    const loadPreview = async () => {
      if (!extension) return;

      try {
        if (isCodeExtension(extension)) {
          setIsLoading(true);
          const response = await fetch(data.src, { credentials: "include" });
          if (!response.ok) {
            throw new Error(`Failed to load file content: ${response.status}`);
          }

          const text = await response.text();
          if (!isCancelled) {
            setContent(text);
          }
          return;
        }

        if (isWordExtension(extension)) {
          setIsLoading(true);
          const response = await fetch(data.src, { credentials: "include" });
          if (!response.ok) {
            throw new Error(`Failed to load DOCX file: ${response.status}`);
          }

          const arrayBuffer = await response.arrayBuffer();
          const mammoth = (await import("mammoth/mammoth.browser")) as TMammothModule;
          const result = await mammoth.convertToHtml(
            { arrayBuffer },
            {
              includeDefaultStyleMap: true,
              includeEmbeddedStyleMap: true,
            }
          );

          if (result.messages?.length) {
            console.info("DOCX preview conversion messages:", result.messages);
          }

          const html = result.value?.trim();
          if (!html) {
            throw new Error("DOCX converted with empty output.");
          }

          if (!isCancelled) {
            setDocxHtml(html);
          }
          return;
        }

        if (isSpreadsheetExtension(extension)) {
          setIsLoading(true);
          const response = await fetch(data.src, { credentials: "include" });
          if (!response.ok) {
            throw new Error(`Failed to load spreadsheet: ${response.status}`);
          }

          const buffer = await response.arrayBuffer();
          const xlsx = (await import("xlsx")) as TXlsxModule;
          const workbook = xlsx.read(buffer, { cellDates: true, dense: true, type: "array" });

          const sheets = workbook.SheetNames.map((sheetName) => {
            const worksheet = workbook.Sheets[sheetName];
            const rows = xlsx.utils.sheet_to_json(worksheet, {
              blankrows: true,
              defval: "",
              header: 1,
              raw: false,
            });

            return {
              name: sheetName,
              rows: normalizeSpreadsheetRows(rows),
            };
          });

          if (!isCancelled) {
            setSpreadsheetSheets(sheets);
          }
        }
      } catch (error) {
        console.error("Failed to preview file:", error);
        if (!isCancelled) {
          setPreviewError("Preview could not be generated for this file.");
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    void loadPreview();

    return () => {
      isCancelled = true;
    };
  }, [isOpen, data]);

  useEffect(() => {
    if (!isOpen || !data) {
      setResolvedPreviewSrc(null);
      return;
    }

    const extension = getPreviewExtension(data);
    if (extension !== "pdf") {
      setResolvedPreviewSrc(data.src);
      return;
    }

    let isCancelled = false;
    setResolvedPreviewSrc(null);

    const resolveSignedPreviewUrl = async () => {
      try {
        const response = await fetch(data.src, { credentials: "include" });

        if (!response.ok) {
          throw new Error(`Failed to resolve preview URL: ${response.status}`);
        }

        if (!isCancelled) {
          setResolvedPreviewSrc(response.url || data.src);
        }
      } catch (error) {
        console.error("Failed to resolve preview URL:", error);
        if (!isCancelled) {
          setResolvedPreviewSrc(data.src);
        }
      }
    };

    void resolveSignedPreviewUrl();

    return () => {
      isCancelled = true;
    };
  }, [isOpen, data]);

  const closeModal = () => {
    setIsOpen(false);
    setData(null);
    setContent(null);
    setDocxHtml(null);
    setPreviewError(null);
    setSpreadsheetSheets([]);
    setSelectedSheetIndex(0);
  };

  if (!data) return null;

  const extension = getPreviewExtension(data);
  const downloadSrc = data.downloadSrc || data.src;
  const previewSrc = resolvedPreviewSrc || data.src;
  const selectedSheet = spreadsheetSheets[selectedSheetIndex] || null;
  const selectedSheetColumns = getSpreadsheetColumns(selectedSheet);
  const selectedSheetRows = getSpreadsheetRows(selectedSheet);
  const codeLines = getCodeLines(content ?? "");
  const isImage = ["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(extension || "");
  const isPdf = extension === "pdf";
  const isWord = isWordExtension(extension);
  const isSpreadsheet = isSpreadsheetExtension(extension);
  const isSlide = isSlideExtension(extension);
  const isArchive = isArchiveExtension(extension);
  const isOffice = isWord || isSpreadsheet || isSlide;
  const isCode = !isImage && !isPdf && !isOffice && (content !== null || isLoading);
  const isDarkMode = resolvedTheme === "dark";
  const scrollSheetTabs = (direction: "left" | "right") => {
    if (!sheetTabsRef.current) return;
    sheetTabsRef.current.scrollBy({
      behavior: "smooth",
      left: direction === "left" ? -240 : 240,
    });
  };

  return (
    <Transition.Root show={isOpen} as={React.Fragment}>
      <Dialog as="div" className="relative z-[9999]" onClose={closeModal}>
        <style>{getPreviewHighlightStyles(isDarkMode)}</style>
        <Transition.Child
          as={React.Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/60 transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 z-10 overflow-hidden">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={React.Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="shadow-2xl flex h-[90vh] w-full max-w-6xl transform flex-col overflow-hidden rounded-xl border border-subtle bg-surface-1 transition-all">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-subtle bg-surface-1 px-6 py-4">
                  <div className="flex min-w-0 items-center gap-4">
                    <div
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-lg bg-surface-2",
                        isImage
                          ? "text-green-500"
                          : isSpreadsheet
                            ? "text-emerald-500"
                            : isCode
                              ? "text-blue-500"
                              : "text-secondary"
                      )}
                    >
                      {isImage ? (
                        <ImageIcon size={20} />
                      ) : isSpreadsheet ? (
                        <FileSpreadsheet size={20} />
                      ) : isCode ? (
                        <FileCode size={20} />
                      ) : (
                        <FileText size={20} />
                      )}
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <Dialog.Title as="h3" className="text-lg truncate leading-6 font-semibold text-primary">
                        {data.name}
                      </Dialog.Title>
                      <span className="text-xs tracking-wider font-medium text-secondary uppercase">
                        {extension} • {data.size ? convertBytesToSize(data.size) : "Unknown size"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Tooltip tooltipContent="Download">
                      <a
                        href={downloadSrc}
                        download={data.name}
                        className="flex h-10 w-10 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-surface-2 hover:text-primary"
                      >
                        <Download size={20} />
                      </a>
                    </Tooltip>
                    <Tooltip tooltipContent="Open in new tab">
                      <a
                        href={data.src}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex h-10 w-10 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-surface-2 hover:text-primary"
                      >
                        <ExternalLink size={20} />
                      </a>
                    </Tooltip>
                    <div className="bg-subtle mx-1 h-6 w-[1px]" />
                    <button
                      type="button"
                      onClick={closeModal}
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-secondary transition-colors hover:bg-surface-2 hover:text-primary"
                    >
                      <X size={20} />
                    </button>
                  </div>
                </div>

                {/* Content Area */}
                <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-surface-2">
                  <div
                    className={cn(
                      "vertical-scrollbar flex scrollbar-sm h-full min-h-0 w-full flex-col overflow-auto p-6",
                      isCode || isWord || isSpreadsheet ? "items-stretch justify-start" : "items-center justify-center"
                    )}
                  >
                    {isLoading ? (
                      <div className="flex h-full flex-col items-center justify-center gap-3">
                        <div className="border-accent-primary h-10 w-10 animate-spin rounded-full border-2 border-t-transparent" />
                        <span className="text-sm font-medium text-secondary">Preparing preview...</span>
                      </div>
                    ) : previewError ? (
                      <div className="flex h-full max-w-md flex-col items-center justify-center gap-6 self-center text-center">
                        <div className="shadow-sm flex h-20 w-20 items-center justify-center rounded-2xl border border-subtle bg-surface-1 text-secondary/30">
                          <FileText size={40} />
                        </div>
                        <div className="flex flex-col gap-2">
                          <span className="text-xl font-bold text-primary">Preview Not Available</span>
                          <p className="text-sm leading-relaxed text-secondary">{previewError}</p>
                        </div>
                        <a
                          href={downloadSrc}
                          download={data.name}
                          className="text-sm shadow-lg shadow-accent-primary/25 mt-4 flex items-center gap-2 rounded-lg bg-accent-primary px-8 py-3 font-bold text-white transition-all hover:opacity-90 active:scale-95"
                        >
                          <Download size={18} />
                          Download File
                        </a>
                      </div>
                    ) : isImage ? (
                      <img
                        src={data.src}
                        alt={data.name}
                        className="shadow-xl max-h-full max-w-full rounded-lg border border-subtle object-contain"
                      />
                    ) : isPdf ? (
                      <iframe
                        src={resolvedPreviewSrc ? `${previewSrc}#toolbar=0` : undefined}
                        title="File preview"
                        sandbox="allow-scripts"
                        className="shadow-inner h-full w-full rounded-lg border border-subtle bg-white"
                      />
                    ) : isWord ? (
                      <div
                        className={cn(
                          "file-preview-docx vertical-scrollbar horizontal-scrollbar shadow-inner flex scrollbar-sm min-h-0 w-full flex-1 overflow-x-auto overflow-y-auto rounded-lg border p-6",
                          isDarkMode ? "border-[#1f2937] bg-[#0f172a]" : "border-[#d8dee4] bg-[#f3f4f6]"
                        )}
                      >
                        <article
                          className={cn(
                            "file-preview-docx-html shadow-sm mx-auto my-0 w-full max-w-4xl rounded-lg px-6 py-8",
                            isDarkMode ? "bg-[#111827]" : "bg-white"
                          )}
                          dangerouslySetInnerHTML={{ __html: docxHtml ?? "" }}
                        />
                      </div>
                    ) : isSpreadsheet ? (
                      <div
                        className={cn(
                          "shadow-inner flex h-full min-h-0 w-full flex-col overflow-hidden rounded-lg border",
                          isDarkMode ? "border-[#1f2937] bg-[#0f172a]" : "border-[#d8dee4] bg-[#ffffff]"
                        )}
                      >
                        <div
                          className={cn(
                            "flex items-center gap-2 border-b px-4 py-3",
                            isDarkMode ? "border-[#1f2937] bg-[#111827]" : "border-[#d8dee4] bg-[#f8fafc]"
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => scrollSheetTabs("left")}
                            className={cn(
                              "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors",
                              isDarkMode
                                ? "border-[#334155] bg-[#0f172a] text-[#cbd5e1] hover:bg-[#1e293b]"
                                : "border-[#d8dee4] bg-white text-[#475569] hover:bg-[#f8fafc]"
                            )}
                          >
                            <ChevronLeft size={16} />
                          </button>
                          <div
                            ref={sheetTabsRef}
                            className="horizontal-scrollbar flex scrollbar-sm min-w-0 flex-1 flex-nowrap items-center gap-2 overflow-x-auto"
                          >
                            {spreadsheetSheets.map((sheet, index) => (
                              <button
                                key={sheet.name}
                                type="button"
                                onClick={() => setSelectedSheetIndex(index)}
                                className={cn(
                                  "text-xs shrink-0 rounded-md px-3 py-1.5 font-semibold transition-colors",
                                  selectedSheetIndex === index
                                    ? "bg-accent-primary text-white"
                                    : isDarkMode
                                      ? "bg-[#1f2937] text-[#cbd5e1] hover:bg-[#273449]"
                                      : "bg-[#e5e7eb] text-[#334155] hover:bg-[#dbe2ea]"
                                )}
                              >
                                {sheet.name}
                              </button>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => scrollSheetTabs("right")}
                            className={cn(
                              "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors",
                              isDarkMode
                                ? "border-[#334155] bg-[#0f172a] text-[#cbd5e1] hover:bg-[#1e293b]"
                                : "border-[#d8dee4] bg-white text-[#475569] hover:bg-[#f8fafc]"
                            )}
                          >
                            <ChevronRight size={16} />
                          </button>
                        </div>

                        {selectedSheet ? (
                          <div className="vertical-scrollbar horizontal-scrollbar scrollbar-sm flex-1 overflow-auto">
                            <table className="text-sm min-w-full border-separate border-spacing-0">
                              <thead className={cn(isDarkMode ? "bg-[#111827]" : "bg-[#f8fafc]")}>
                                <tr>
                                  <th
                                    className={cn(
                                      "text-xs sticky top-0 left-0 z-20 min-w-14 border-r px-3 py-2 text-right font-semibold",
                                      isDarkMode
                                        ? "border-[#1f2937] bg-[#111827] text-[#94a3b8]"
                                        : "border-[#d8dee4] bg-[#f8fafc] text-[#64748b]"
                                    )}
                                  >
                                    #
                                  </th>
                                  {selectedSheetColumns.map((column) => (
                                    <th
                                      key={column.key}
                                      className={cn(
                                        "text-xs sticky top-0 z-10 border-b px-4 py-2 text-left font-semibold",
                                        isDarkMode
                                          ? "border-[#1f2937] bg-[#111827] text-[#cbd5e1]"
                                          : "border-[#d8dee4] bg-[#f8fafc] text-[#334155]"
                                      )}
                                    >
                                      {column.label}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {selectedSheetRows.map((row) => (
                                  <tr key={row.key}>
                                    <td
                                      className={cn(
                                        "text-xs sticky left-0 z-[1] border-r px-3 py-2 text-right align-top",
                                        isDarkMode
                                          ? "border-[#1f2937] bg-[#111827] text-[#64748b]"
                                          : "border-[#d8dee4] bg-[#f8fafc] text-[#64748b]"
                                      )}
                                    >
                                      {row.rowNumber}
                                    </td>
                                    {row.cells.map((cell) => (
                                      <td
                                        key={cell.key}
                                        className={cn(
                                          "max-w-[320px] border-b px-4 py-2 align-top whitespace-pre-wrap",
                                          isDarkMode
                                            ? "border-[#1f2937] text-[#e5e7eb]"
                                            : "border-[#eef2f7] text-[#0f172a]"
                                        )}
                                      >
                                        {cell.value || <span className="opacity-40">&nbsp;</span>}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className="text-sm flex flex-1 items-center justify-center text-secondary">
                            This spreadsheet does not contain visible data.
                          </div>
                        )}
                      </div>
                    ) : isCode ? (
                      <div className="file-preview-syntax flex h-full min-h-0 w-full">
                        <div
                          className={cn(
                            "shadow-inner flex h-full min-h-0 w-full flex-col overflow-hidden rounded-lg border",
                            isDarkMode ? "border-[#0d1117] bg-[#0d1117]" : "border-[#d0d7de] bg-[#f6f8fa]"
                          )}
                        >
                          <div
                            className={cn(
                              "flex items-center justify-between border-b px-4 py-2",
                              isDarkMode ? "border-[#1f2937] bg-[#111827]" : "border-[#d8dee4] bg-[#ffffff]"
                            )}
                          >
                            <span className={cn("text-xs font-mono", isDarkMode ? "text-[#9ca3af]" : "text-[#57606a]")}>
                              {data.name}
                            </span>
                            <span
                              className={cn(
                                "tracking-widest text-[10px] font-bold uppercase",
                                isDarkMode ? "text-[#9ca3af]" : "text-[#57606a]"
                              )}
                            >
                              {extension}
                            </span>
                          </div>
                          <div className="vertical-scrollbar horizontal-scrollbar scrollbar-sm min-h-0 flex-1 overflow-x-auto overflow-y-auto">
                            <div className="font-mono grid min-w-full grid-cols-[auto_1fr] text-[13px] leading-6">
                              {codeLines.map((line) => (
                                <React.Fragment key={line.key}>
                                  <div
                                    className={cn(
                                      "text-xs sticky left-0 border-r px-4 text-right select-none",
                                      isDarkMode
                                        ? "border-[#1f2937] bg-[#111827] text-[#6b7280]"
                                        : "border-[#d8dee4] bg-[#ffffff] text-[#6e7781]"
                                    )}
                                  >
                                    {line.lineNumber}
                                  </div>
                                  <div
                                    className={cn(
                                      "hljs px-4 break-all whitespace-pre-wrap selection:bg-accent-primary/20 selection:text-accent-primary",
                                      isDarkMode
                                        ? line.lineNumber % 2 === 1
                                          ? "bg-[#0d1117] text-[#e6edf3]"
                                          : "bg-[#0f1520] text-[#e6edf3]"
                                        : line.lineNumber % 2 === 1
                                          ? "bg-[#f6f8fa] text-[#24292f]"
                                          : "bg-[#ffffff] text-[#24292f]"
                                    )}
                                    dangerouslySetInnerHTML={{
                                      __html: renderPreviewLine(line.line, extension),
                                    }}
                                  ></div>
                                </React.Fragment>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : isSlide || isArchive ? (
                      <div className="flex h-full max-w-md flex-col items-center justify-center gap-6 self-center text-center">
                        <div className="shadow-sm flex h-20 w-20 items-center justify-center rounded-2xl border border-subtle bg-surface-1 text-secondary/30">
                          <FileText size={40} />
                        </div>
                        <div className="flex flex-col gap-2">
                          <span className="text-xl font-bold text-primary">Preview Not Available</span>
                          <p className="text-sm leading-relaxed text-secondary">
                            {isSlide
                              ? "PowerPoint files are not previewed locally yet. Use download or open the file in a desktop app."
                              : "Archive files are not supported in the in-app preview yet."}
                          </p>
                        </div>
                        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                          <a
                            href={downloadSrc}
                            download={data.name}
                            className="text-sm shadow-lg shadow-accent-primary/25 flex items-center gap-2 rounded-lg bg-accent-primary px-6 py-3 font-bold text-white transition-all hover:opacity-90 active:scale-95"
                          >
                            <Download size={18} />
                            Download File
                          </a>
                          <a
                            href={data.src}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm flex items-center gap-2 rounded-lg border border-subtle bg-surface-1 px-6 py-3 font-semibold text-primary transition-colors hover:bg-surface-2"
                          >
                            <ExternalLink size={18} />
                            Open in New Tab
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div className="flex max-w-md flex-col items-center gap-6 text-center">
                        <div className="shadow-sm flex h-20 w-20 items-center justify-center rounded-2xl border border-subtle bg-surface-1 text-secondary/30">
                          <FileText size={40} />
                        </div>
                        <div className="flex flex-col gap-2">
                          <span className="text-xl font-bold text-primary">Preview Not Available</span>
                          <p className="text-sm leading-relaxed text-secondary">
                            We don't support online preview for this file type yet. You can download the file to view it
                            on your device.
                          </p>
                        </div>
                        <a
                          href={downloadSrc}
                          download={data.name}
                          className="text-sm shadow-lg shadow-accent-primary/25 mt-4 flex items-center gap-2 rounded-lg bg-accent-primary px-8 py-3 font-bold text-white transition-all hover:opacity-90 active:scale-95"
                        >
                          <Download size={18} />
                          Download File
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
};
