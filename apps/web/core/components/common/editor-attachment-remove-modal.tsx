/**
 * Copyright (c) 2023-present Plane Software, Inc. and contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 * See the LICENSE file for details.
 */

import { useEffect, useState } from "react";
import { AlertModalCore } from "@plane/ui";

type TRemoveAttachmentConfirmDetail = {
  attachmentId: string;
  attachmentName?: string | null;
  onConfirm: () => void;
};

export const EditorAttachmentRemoveModal = () => {
  const [payload, setPayload] = useState<TRemoveAttachmentConfirmDetail | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const handleOpen = (event: CustomEvent<TRemoveAttachmentConfirmDetail>) => {
      setPayload(event.detail);
      setIsSubmitting(false);
    };

    window.addEventListener("open-editor-attachment-remove-confirm", handleOpen as EventListener);
    return () => window.removeEventListener("open-editor-attachment-remove-confirm", handleOpen as EventListener);
  }, []);

  const handleClose = () => {
    setPayload(null);
    setIsSubmitting(false);
  };

  const handleSubmit = async () => {
    if (!payload) return;

    setIsSubmitting(true);
    try {
      payload.onConfirm();
      handleClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AlertModalCore
      content={
        <>
          Are you sure you want to remove attachment{" "}
          <span className="font-bold">{payload?.attachmentName || "this file"}</span>? This will remove it from the
          editor.
        </>
      }
      handleClose={handleClose}
      handleSubmit={handleSubmit}
      isOpen={Boolean(payload)}
      isSubmitting={isSubmitting}
      title="Remove attachment"
    />
  );
};
