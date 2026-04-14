/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { ReactNodeViewRenderer } from "@tiptap/react";
import { v4 as uuidv4 } from "uuid";
// constants
import { ACCEPTED_ATTACHMENT_MIME_TYPES } from "@/constants/config";
// helpers
import { isFileValid } from "@/helpers/file";
import { insertEmptyParagraphAtNodeBoundaries } from "@/helpers/insert-empty-paragraph-at-node-boundary";
import { getImageComponentImageFileMap } from "../custom-image/utils";
// types
import type { TFileHandler } from "@/types";
// local imports
import { CustomAttachmentNodeView } from "./components/node-view";
import { CustomAttachmentExtensionConfig } from "./extension-config";
import type {
  CustomAttachmentExtensionOptions,
  CustomAttachmentExtensionStorage,
  InsertAttachmentComponentProps,
} from "./types";
import { ECustomAttachmentAttributeNames, ECustomAttachmentStatus } from "./types";

type Props = {
  fileHandler: TFileHandler;
  isEditable: boolean;
};

export function CustomAttachmentExtension(props: Props) {
  const { fileHandler, isEditable } = props;
  const { getAssetSrc, getAssetDownloadSrc, restore: restoreAttachmentFn } = fileHandler;

  return CustomAttachmentExtensionConfig.extend<CustomAttachmentExtensionOptions, CustomAttachmentExtensionStorage>({
    selectable: isEditable,
    draggable: isEditable,

    addOptions() {
      const upload = "upload" in fileHandler ? fileHandler.upload : undefined;
      return {
        ...this.parent?.(),
        getAttachmentDownloadSource: getAssetDownloadSrc,
        getAttachmentSource: getAssetSrc,
        restoreAttachment: restoreAttachmentFn,
        uploadAttachment: upload,
      };
    },

    addStorage() {
      const maxFileSize = "validation" in fileHandler ? fileHandler.validation?.maxFileSize : 0;

      return {
        fileMap: new Map(),
        deletedAttachmentSet: new Map<string, boolean>(),
        maxFileSize,
      };
    },

    addCommands() {
      return {
        insertAttachmentComponent:
          (commandProps: InsertAttachmentComponentProps) =>
          ({ commands }) => {
            if (
              commandProps?.file &&
              !isFileValid({
                acceptedMimeTypes: ACCEPTED_ATTACHMENT_MIME_TYPES,
                file: commandProps.file,
                maxFileSize: this.storage.maxFileSize,
                onError: (_error, message) => alert(message),
              })
            ) {
              return false;
            }

            const fileId = uuidv4();
            const imageComponentImageFileMap = getImageComponentImageFileMap(this.editor);

            if (imageComponentImageFileMap) {
              if (commandProps?.event === "drop" && commandProps.file) {
                imageComponentImageFileMap.set(fileId, {
                  file: commandProps.file,
                  event: commandProps.event,
                });
              } else if (commandProps.event === "insert") {
                imageComponentImageFileMap.set(fileId, {
                  event: commandProps.event,
                  hasOpenedFileInputOnce: false,
                });
              }
            }

            const attributes = {
              [ECustomAttachmentAttributeNames.ID]: fileId,
              [ECustomAttachmentAttributeNames.STATUS]: ECustomAttachmentStatus.PENDING,
              [ECustomAttachmentAttributeNames.NAME]: commandProps?.file?.name || null,
              [ECustomAttachmentAttributeNames.SIZE]: commandProps?.file?.size || null,
            };

            if (commandProps.pos) {
              return commands.insertContentAt(commandProps.pos, {
                type: this.name,
                attrs: attributes,
              });
            }
            return commands.insertContent({
              type: this.name,
              attrs: attributes,
            });
          },
      };
    },

    addKeyboardShortcuts() {
      return {
        ArrowDown: insertEmptyParagraphAtNodeBoundaries("down", this.name),
        ArrowUp: insertEmptyParagraphAtNodeBoundaries("up", this.name),
      };
    },

    addNodeView() {
      return ReactNodeViewRenderer((p) => <CustomAttachmentNodeView {...p} />);
    },
  });
}
