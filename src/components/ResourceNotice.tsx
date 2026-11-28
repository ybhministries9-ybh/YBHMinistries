import type { LucideIcon } from "lucide-react";
import { RefreshCw } from "lucide-react";

interface ResourceNoticeProps {
  icon: LucideIcon;
  title: string;
  message: string;
  /** When provided, a "Try again" button is shown that calls this handler. */
  onRetry?: () => void;
}

/**
 * Centered notice card for the Resources tabs, used when a tab has no items
 * or when its content could not be loaded.
 */
export function ResourceNotice({ icon: Icon, title, message, onRetry }: ResourceNoticeProps) {
  return (
    <div className="col-span-full flex justify-center py-12">
      <div
        role={onRetry ? "alert" : "status"}
        className="w-full max-w-md bg-[#1a1a1a] border border-[#333] rounded-xl px-6 py-10 text-center"
      >
        <div className="w-14 h-14 rounded-full bg-[#2E2E2E] flex items-center justify-center mx-auto mb-4">
          <Icon className="w-6 h-6 text-[#b5b5b5]" aria-hidden="true" />
        </div>
        <h3 className="text-white text-lg font-medium mb-2">{title}</h3>
        <p className="text-[#b5b5b5] text-sm leading-relaxed">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-5 inline-flex items-center gap-2 border border-[#FDB813] text-[#FDB813] text-sm font-medium px-4 py-2 rounded-full transition-colors duration-200 hover:bg-[#FDB813] hover:text-black cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
