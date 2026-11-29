import type { LucideIcon } from "lucide-react";
import { RefreshCw } from "lucide-react";

interface NoticeCardProps {
  icon: LucideIcon;
  title: string;
  message: string;
  /** When provided, a "Try again" button is shown that calls this handler. */
  onRetry?: () => void;
  /** Label for the retry button (pass a translated string where needed). */
  retryLabel?: string;
}

const MUTED_TEXT = "#b5b5b5";

/**
 * Centered notice card for public pages (Resources, Gallery), used when a
 * section has no items or when its content could not be loaded.
 *
 * Padding, border and muted text colour are inline styles because the site's
 * precompiled stylesheet has no `py-10`, `border-[#333]` or `text-[#b5b5b5]`.
 */
export function NoticeCard({ icon: Icon, title, message, onRetry, retryLabel = "Try again" }: NoticeCardProps) {
  return (
    <div className="col-span-full flex justify-center py-12">
      <div
        role={onRetry ? "alert" : "status"}
        className="w-full max-w-md bg-[#1a1a1a] rounded-xl px-6 text-center"
        style={{ paddingTop: "2.5rem", paddingBottom: "2.5rem", border: "1px solid #333" }}
      >
        <div className="w-14 h-14 rounded-full bg-[#2E2E2E] flex items-center justify-center mx-auto mb-4">
          <Icon className="w-6 h-6" style={{ color: MUTED_TEXT }} aria-hidden="true" />
        </div>
        <h3 className="text-white text-lg font-medium mb-2">{title}</h3>
        <p className="text-sm leading-relaxed" style={{ color: MUTED_TEXT }}>{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-5 inline-flex items-center gap-2 border border-[#FDB813] text-[#FDB813] text-sm font-medium px-4 py-2 rounded-full transition-colors duration-200 hover:bg-[#FDB813] hover:text-black cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            {retryLabel}
          </button>
        )}
      </div>
    </div>
  );
}
