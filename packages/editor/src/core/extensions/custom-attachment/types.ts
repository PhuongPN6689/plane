/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import type { Node } from "@tiptap/core";
import type { TFileHandler } from "@/types";

export enum ECustomAttachmentAttributeNames {
  ID = "id",
  SOURCE = "src",
  NAME = "name",
  SIZE = "size",
  STATUS = "status",
}

export enum ECustomAttachmentStatus {
  PENDING = "pending",
  UPLOADING = "uploading",
  UPLOADED = "uploaded",
  FAILED = "failed",
}

export type InsertAttachmentComponentProps = {
  file?: File;
  pos?: number;
  event: "insert" | "drop";
};

export type CustomAttachmentExtensionOptions = {
  getAttachmentDownloadSource: TFileHandler["getAssetDownloadSrc"];
  getAttachmentSource: TFileHandler["getAssetSrc"];
  restoreAttachment: TFileHandler["restore"];
  confirmRemoveAttachment?: (props: {
    attachmentId: string;
    attachmentName?: string | null;
    onConfirm: () => void;
  }) => void;
  uploadAttachment?: TFileHandler["upload"];
  HTMLAttributes?: Record<string, any>;
};

export type CustomAttachmentExtensionStorage = {
  fileMap: Map<string, { file?: File; event: "insert" | "drop"; hasOpenedFileInputOnce?: boolean }>;
  deletedAttachmentSet: Map<string, boolean>;
  maxFileSize: number;
};

export type CustomAttachmentExtensionType = Node<CustomAttachmentExtensionOptions, CustomAttachmentExtensionStorage>;

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    customAttachment: {
      /**
       * Inserts an attachment component
       */
      insertAttachmentComponent: (props: InsertAttachmentComponentProps) => ReturnType;
    };
  }
}
