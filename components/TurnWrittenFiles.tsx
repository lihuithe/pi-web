"use client";

import { useI18n } from "@/hooks/useI18n";
import { getFileName } from "@/lib/file-paths";
import type { WrittenFile } from "@/lib/turn-written-files";
import { getFileIcon } from "./FileIcons";

/**
 * Lists the files a turn actually wrote, as buttons that open each one in the
 * preview pane. Entries come from the turn's successful `write`/`edit` tool
 * calls — the reply text is never scanned for paths.
 */
export function TurnWrittenFiles({ files, onOpenFile }: {
  files: WrittenFile[];
  onOpenFile?: (filePath: string) => void;
}) {
  const { t } = useI18n();
  if (files.length === 0) return null;

  return (
    <details className="transcript-file-changes">
      <summary>
        {t("chat.filesWritten")} <span className="transcript-file-count">{files.length}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m4 2.5 3.5 3.5L4 9.5" />
        </svg>
      </summary>
      <div className="transcript-file-list">
        {files.map(({ filePath }) => {
          const name = getFileName(filePath);
          return (
            <button
              key={filePath}
              type="button"
              title={filePath}
              aria-label={t("chat.openWrittenFile", { name })}
              disabled={!onOpenFile}
              onClick={() => onOpenFile?.(filePath)}
            >
              {getFileIcon(name, 12)}
              <span>{name}</span>
            </button>
          );
        })}
      </div>
    </details>
  );
}
