/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import React, { useState, useEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { X, Download, ExternalLink, FileText, ImageIcon, FileCode, Info } from "lucide-react";
// ui
import { Tooltip } from "@plane/ui";
// utils
import { cn, convertBytesToSize } from "@plane/utils";

type TFilePreviewData = {
  src: string;
  name: string;
  size?: number;
};

export const FilePreviewModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [data, setData] = useState<TFilePreviewData | null>(null);
  const [content, setContent] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const handleOpen = (e: any) => {
      setData(e.detail);
      setIsOpen(true);
    };

    window.addEventListener("open-file-preview", handleOpen);
    return () => window.removeEventListener("open-file-preview", handleOpen);
  }, []);

  useEffect(() => {
    if (isOpen && data) {
      const extension = data.name.split(".").pop()?.toLowerCase();
      const codeExtensions = [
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
      ];

      if (codeExtensions.includes(extension || "")) {
        setIsLoading(true);
        fetch(data.src)
          .then((res) => res.text())
          .then((text) => {
            setContent(text);
            return text;
          })
          .catch(() => {
            setContent("Failed to load file content. The file might be binary or you might not have access.");
          })
          .finally(() => {
            setIsLoading(false);
          });
      } else {
        setContent(null);
      }
    }
  }, [isOpen, data]);

  const closeModal = () => {
    setIsOpen(false);
    setData(null);
    setContent(null);
  };

  if (!data) return null;

  const extension = data.name.split(".").pop()?.toLowerCase();
  const isImage = ["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(extension || "");
  const isPdf = extension === "pdf";
  const isOffice = ["doc", "docx", "xls", "xlsx", "ppt", "pptx"].includes(extension || "");
  const isCode = !isImage && !isPdf && !isOffice && (content !== null || isLoading);

  return (
    <Transition.Root show={isOpen} as={React.Fragment}>
      <Dialog as="div" className="relative z-[9999]" onClose={closeModal}>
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
                        isImage ? "text-green-500" : isCode ? "text-blue-500" : "text-secondary"
                      )}
                    >
                      {isImage ? <ImageIcon size={20} /> : isCode ? <FileCode size={20} /> : <FileText size={20} />}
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
                        href={data.src}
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
                <div className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-surface-2">
                  {isOffice && (
                    <div className="absolute top-4 left-1/2 z-10 -translate-x-1/2">
                      <div className="border-blue-500/20 bg-blue-500/10 text-xs text-blue-600 flex items-center gap-2 rounded-full border px-4 py-1.5 font-medium backdrop-blur-md">
                        <Info size={14} />
                        <span>Previewing via Google Docs Viewer. External access required.</span>
                      </div>
                    </div>
                  )}

                  <div className="custom-scrollbar flex h-full w-full flex-col items-center justify-center overflow-auto p-6">
                    {isImage ? (
                      <img
                        src={data.src}
                        alt={data.name}
                        className="shadow-xl max-h-full max-w-full rounded-lg border border-subtle object-contain"
                      />
                    ) : isPdf ? (
                      <iframe
                        src={`${data.src}#toolbar=0`}
                        title="File preview"
                        sandbox="allow-scripts"
                        className="shadow-inner h-full w-full rounded-lg border border-subtle bg-white"
                      />
                    ) : isOffice ? (
                      <iframe
                        src={`https://docs.google.com/viewer?url=${encodeURIComponent(data.src)}&embedded=true`}
                        title="File preview"
                        sandbox="allow-scripts"
                        className="shadow-inner h-full w-full rounded-lg border border-subtle bg-white"
                      />
                    ) : isCode ? (
                      isLoading ? (
                        <div className="flex flex-col items-center gap-3">
                          <div className="border-accent-primary h-10 w-10 animate-spin rounded-full border-2 border-t-transparent" />
                          <span className="text-sm font-medium text-secondary">Reading file content...</span>
                        </div>
                      ) : (
                        <div className="shadow-inner flex h-full w-full flex-col overflow-hidden rounded-lg border border-subtle bg-surface-1">
                          <div className="flex items-center justify-between border-b border-subtle bg-surface-2 px-4 py-2">
                            <span className="text-xs font-mono text-secondary">{data.name}</span>
                            <span className="tracking-widest text-[10px] font-bold text-secondary uppercase">
                              {extension}
                            </span>
                          </div>
                          <pre className="text-sm font-mono custom-scrollbar flex-1 overflow-auto p-6 leading-relaxed whitespace-pre-wrap text-primary selection:bg-accent-primary/20 selection:text-accent-primary">
                            {content}
                          </pre>
                        </div>
                      )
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
                          href={data.src}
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
