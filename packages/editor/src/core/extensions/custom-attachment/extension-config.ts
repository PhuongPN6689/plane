/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { Node, mergeAttributes } from "@tiptap/core";
// constants
import { CORE_EXTENSIONS } from "@/constants/extension";
// local imports
import type { CustomAttachmentExtensionOptions } from "./types";
import { ECustomAttachmentAttributeNames, ECustomAttachmentStatus } from "./types";

export const CustomAttachmentExtensionConfig = Node.create<CustomAttachmentExtensionOptions>({
  name: CORE_EXTENSIONS.CUSTOM_ATTACHMENT,

  group: "block",

  atom: true,

  draggable: true,

  addOptions() {
    return {
      getAttachmentDownloadSource: async (src: string) => src,
      getAttachmentSource: async (src: string) => src,
      restoreAttachment: async () => {},
      confirmRemoveAttachment: undefined,
      uploadAttachment: undefined,
      HTMLAttributes: {
        class: "attachment-component",
      },
    };
  },

  addAttributes() {
    return {
      [ECustomAttachmentAttributeNames.ID]: {
        default: null,
      },
      [ECustomAttachmentAttributeNames.SOURCE]: {
        default: null,
      },
      [ECustomAttachmentAttributeNames.NAME]: {
        default: null,
      },
      [ECustomAttachmentAttributeNames.SIZE]: {
        default: null,
      },
      [ECustomAttachmentAttributeNames.STATUS]: {
        default: ECustomAttachmentStatus.PENDING,
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: `div[data-type="${this.name}"]`,
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(this.options.HTMLAttributes ?? {}, HTMLAttributes, { "data-type": this.name })];
  },
});
