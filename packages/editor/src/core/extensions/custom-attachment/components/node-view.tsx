/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { NodeViewWrapper } from "@tiptap/react";
import type { NodeViewProps } from "@tiptap/react";
import { FileIcon, Download, Eye, GripVertical, Loader2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// constants
import { ACCEPTED_ATTACHMENT_MIME_TYPES } from "@/constants/config";
// utils
import { cn, convertBytesToSize } from "@plane/utils";
// hooks
import { useUploader, useDropZone, uploadFirstFileAndInsertRemaining } from "@/hooks/use-file-upload";
// local imports
import { ECustomAttachmentAttributeNames, ECustomAttachmentStatus } from "../types";

const getAttachmentComponentFileMap = (editor: NodeViewProps["editor"]) => editor.storage.attachmentComponent?.fileMap;

export const CustomAttachmentNodeView = (props: NodeViewProps) => {
  const { editor, node, getPos, updateAttributes, selected, extension } = props;
  const { id, src, name, size, status } = node.attrs;

  // refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasTriggeredFilePickerRef = useRef(false);
  const hasTriedUploadingOnMountRef = useRef(false);
  // states
  const [resolvedSrc, setResolvedSrc] = useState<string>("");
  const [resolvedDownloadSrc, setResolvedDownloadSrc] = useState<string>("");

  // derived values
  const attachmentFileMap = useMemo(() => getAttachmentComponentFileMap(editor), [editor]);
  const isTouchDevice = !!editor.storage.utility.isTouchDevice;

  const onUpload = useCallback(
    (url: string, file: File) => {
      if (url) {
        updateAttributes({
          [ECustomAttachmentAttributeNames.SOURCE]: url,
          [ECustomAttachmentAttributeNames.STATUS]: ECustomAttachmentStatus.UPLOADED,
          [ECustomAttachmentAttributeNames.NAME]: file.name,
          [ECustomAttachmentAttributeNames.SIZE]: file.size,
        });
        attachmentFileMap?.delete(id);
      }
    },
    [id, updateAttributes, attachmentFileMap]
  );

  const uploadAttachmentEditorCommand = useCallback(
    async (file: File) => {
      updateAttributes({ [ECustomAttachmentAttributeNames.STATUS]: ECustomAttachmentStatus.UPLOADING });
      return await extension.options.uploadAttachment?.(id ?? "", file);
    },
    [extension.options, id, updateAttributes]
  );

  const handleProgressStatus = useCallback(
    (isUploading: boolean) => {
      editor.storage.utility.uploadInProgress = isUploading;
    },
    [editor]
  );

  const { isUploading, uploadFile } = useUploader({
    acceptedMimeTypes: ACCEPTED_ATTACHMENT_MIME_TYPES,
    editorCommand: uploadAttachmentEditorCommand,
    handleProgressStatus,
    maxFileSize:
      (editor.storage.attachmentComponent as { maxFileSize?: number } | undefined)?.maxFileSize ?? 5 * 1024 * 1024,
    onInvalidFile: (_error, _file, message) => alert(message),
    onUpload,
  });

  const { onDrop, onDragEnter, onDragLeave, draggedInside } = useDropZone({
    editor,
    getPos,
    type: "attachment",
    uploader: uploadFile,
  });

  useEffect(() => {
    if (hasTriedUploadingOnMountRef.current) return;

    const meta = attachmentFileMap?.get(id ?? "");
    if (meta) {
      if (meta.event === "drop" && "file" in meta) {
        hasTriedUploadingOnMountRef.current = true;
        uploadFile(meta.file);
      } else if (meta.event === "insert" && fileInputRef.current && !hasTriggeredFilePickerRef.current) {
        if (meta.hasOpenedFileInputOnce) return;
        if (!isTouchDevice) {
          fileInputRef.current.click();
        }
        hasTriggeredFilePickerRef.current = true;
        attachmentFileMap?.set(id ?? "", { ...meta, hasOpenedFileInputOnce: true });
      }
    } else {
      hasTriedUploadingOnMountRef.current = true;
    }
  }, [id, attachmentFileMap, uploadFile, isTouchDevice]);

  const onFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      e.preventDefault();
      const filesList = e.target.files;
      const pos = getPos();
      if (!filesList || pos === undefined) return;

      await uploadFirstFileAndInsertRemaining({
        editor,
        filesList,
        pos,
        type: "attachment",
        uploader: uploadFile,
      });
    },
    [editor, getPos, uploadFile]
  );

  const isUploadingState = status === ECustomAttachmentStatus.UPLOADING || isUploading;

  useEffect(() => {
    if (!src) {
      setResolvedSrc("");
      setResolvedDownloadSrc("");
      return;
    }

    let isCancelled = false;

    const resolveAttachmentSources = async () => {
      try {
        const [previewUrl, downloadUrl] = await Promise.all([
          extension.options.getAttachmentSource?.(src),
          extension.options.getAttachmentDownloadSource?.(src),
        ]);

        if (isCancelled) return;

        setResolvedSrc(previewUrl ?? "");
        setResolvedDownloadSrc(downloadUrl ?? previewUrl ?? "");
      } catch (error) {
        if (isCancelled) return;
        console.error("Error resolving attachment source:", error);
        setResolvedSrc("");
        setResolvedDownloadSrc("");
      }
    };

    void resolveAttachmentSources();

    return () => {
      isCancelled = true;
    };
  }, [src, extension.options]);

  const handlePreview = useCallback(() => {
    const previewSource = resolvedSrc || resolvedDownloadSrc;
    if (!previewSource) return;

    const event = new CustomEvent("open-file-preview", {
      detail: {
        downloadSrc: resolvedDownloadSrc || previewSource,
        name,
        size,
        src: previewSource,
      },
    });
    window.dispatchEvent(event);
  }, [name, resolvedDownloadSrc, resolvedSrc, size]);

  const handleDownload = useCallback(() => {
    const downloadSource = resolvedDownloadSrc || resolvedSrc;
    if (!downloadSource) return;

    window.open(downloadSource, "_blank", "noopener,noreferrer");
  }, [resolvedDownloadSrc, resolvedSrc]);

  const handleRemove = useCallback(() => {
    const pos = getPos();
    if (typeof pos !== "number") return;

    const deleteAttachmentNode = () => {
      editor
        .chain()
        .focus()
        .deleteRange({
          from: pos,
          to: pos + node.nodeSize,
        })
        .run();
    };

    if (extension.options.confirmRemoveAttachment) {
      extension.options.confirmRemoveAttachment({
        attachmentId: id ?? "",
        attachmentName: name,
        onConfirm: deleteAttachmentNode,
      });
      return;
    }

    deleteAttachmentNode();
  }, [editor, extension.options, getPos, id, name, node.nodeSize]);

  return (
    <NodeViewWrapper className="editor-attachment-component my-2">
      <div
        className={cn(
          "group hover:border-accent-primary relative flex items-center gap-3 rounded-lg border border-subtle bg-surface-2 p-3 transition-all",
          {
            "ring-accent-primary ring-2 ring-offset-2": selected,
            "border-accent-primary bg-accent-primary/5": draggedInside,
          }
        )}
        onDrop={onDrop}
        onDragOver={onDragEnter}
        onDragLeave={onDragLeave}
      >
        {editor.isEditable && (
          <button
            type="button"
            className="flex h-8 w-8 shrink-0 cursor-grab items-center justify-center rounded text-secondary transition-colors hover:bg-surface-1 hover:text-primary active:cursor-grabbing"
            data-drag-handle
            title="Drag to move"
          >
            <GripVertical size={18} />
          </button>
        )}

        <div className="flex h-10 w-10 items-center justify-center rounded bg-surface-1 text-secondary group-hover:text-accent-primary">
          <FileIcon size={24} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col truncate">
          <span className="text-sm truncate font-medium text-primary">{name || "Untitled attachment"}</span>
          <span className="text-xs text-secondary">{size ? convertBytesToSize(size) : "Unknown size"}</span>
        </div>

        <div className="flex items-center gap-2">
          {isUploadingState ? (
            <Loader2 size={18} className="animate-spin text-secondary" />
          ) : status === ECustomAttachmentStatus.UPLOADED ? (
            <>
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded text-secondary transition-colors hover:bg-surface-1 hover:text-primary"
                onClick={handleDownload}
                title="Download"
              >
                <Download size={18} />
              </button>
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded text-secondary transition-colors hover:bg-surface-1 hover:text-primary"
                onClick={handlePreview}
                title="Preview"
              >
                <Eye size={18} />
              </button>
            </>
          ) : (
            <button
              type="button"
              className="text-xs font-medium text-accent-primary hover:underline"
              onClick={() => fileInputRef.current?.click()}
            >
              Click to upload
            </button>
          )}

          {editor.isEditable && (
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded text-secondary transition-colors hover:bg-danger-subtle hover:text-danger-primary"
              onClick={handleRemove}
              title="Remove"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          onChange={onFileChange}
          onClick={(event) => {
            event.currentTarget.value = "";
          }}
        />
      </div>
    </NodeViewWrapper>
  );
};
