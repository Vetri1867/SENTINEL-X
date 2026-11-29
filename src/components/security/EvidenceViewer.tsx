import { useState } from 'react';
import { ChevronDown, ChevronRight, ShieldAlert } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/lib/utils';

interface EvidenceBlockProps {
  title: string;
  content: string;
  badge?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
  className?: string;
}

/**
 * Renders untrusted scan evidence strictly as escaped plain text.
 * Never parses or executes HTML/JavaScript received from any API payload.
 */
export function EvidenceViewer({
  title,
  content,
  badge,
  collapsible = false,
  defaultOpen = true,
  className,
}: EvidenceBlockProps) {
  const { pushToast } = useToast();
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg border border-[#292929] bg-[#050505]',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#292929] bg-[#0B0B0B] px-3.5 py-2 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          {collapsible && (
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-label={`Toggle ${title}`}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[#292929] bg-[#111111] text-[#B5B5B5] hover:text-[#FFFFFF]"
            >
              {open ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
            </button>
          )}
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#777777]" />
          <span className="truncate font-mono text-xs font-medium uppercase tracking-wider text-[#FFFFFF]">
            {title}
          </span>
          {badge && (
            <span className="rounded border border-[#292929] bg-[#191919] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#B5B5B5]">
              {badge}
            </span>
          )}
        </div>

        <CopyButton
          value={content}
          size="sm"
          aria-label={`Copy ${title}`}
          className="min-h-[36px] min-w-[36px] border border-[#292929] bg-[#111111] text-[#B5B5B5] hover:border-[#FFFFFF]/40 hover:text-[#FFFFFF]"
          onClick={() =>
            pushToast({
              variant: 'info',
              title: 'Copied to clipboard',
              description: `${title} copied as plain text.`,
            })
          }
        />
      </div>
      {open && (
        <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-[#FFFFFF]/90 whitespace-pre-wrap break-words sm:p-4">
          <code>{content}</code>
        </pre>
      )}
    </div>
  );
}
