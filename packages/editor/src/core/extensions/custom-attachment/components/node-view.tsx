/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { NodeViewWrapper } from "@tiptap/react";
import type { NodeViewProps } from "@tiptap/react";
import { FileIcon, Download, Eye, Loader2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef } from "react";
// utils
import { cn, convertBytesToSize } from "@plane/utils";
// hooks
import { useUploader, useDropZone, uploadFirstFileAndInsertRemaining } from "@/hooks/use-file-upload";
// local imports
import { ECustomAttachmentAttributeNames, ECustomAttachmentStatus } from "../types";
import { getImageComponentImageFileMap } from "../../custom-image/utils";

export const CustomAttachmentNodeView = (props: NodeViewProps) => {
  const { editor, node, getPos, updateAttributes, selected, extension } = props;
  const { id, src, name, size, status } = node.attrs;

  // refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasTriggeredFilePickerRef = useRef(false);
  const hasTriedUploadingOnMountRef = useRef(false);

  // derived values
  const attachmentFileMap = useMemo(() => getImageComponentImageFileMap(editor), [editor]);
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
    acceptedMimeTypes: [], // handled by validator
    editorCommand: uploadAttachmentEditorCommand,
    handleProgressStatus,
    maxFileSize: extension.storage.maxFileSize,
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

  return (
    <NodeViewWrapper className="my-2">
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
                onClick={() => window.open(src, "_blank")}
                title="Download"
              >
                <Download size={18} />
              </button>
              <button
                type="button"
                className="flex h-8 w-8 items-center justify-center rounded text-secondary transition-colors hover:bg-surface-1 hover:text-primary"
                onClick={() => {
                  const event = new CustomEvent("open-file-preview", { detail: { src, name, size } });
                  window.dispatchEvent(event);
                }}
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
              onClick={() => editor.commands.deleteNode(node.type.name)}
              title="Remove"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <input type="file" ref={fileInputRef} className="hidden" onChange={onFileChange} />
      </div>
    </NodeViewWrapper>
  );
};
