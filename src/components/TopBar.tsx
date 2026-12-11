import { Check, Copy } from 'lucide-react';

export type WorkspaceTab = 'diagram' | 'profile' | 'calculator';

interface TopBarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onCopyDiagram: () => void;
  copied: boolean;
}

const NAV_ITEMS: { id: WorkspaceTab; label: string }[] = [
  { id: 'diagram', label: 'DOM Diagram' },
  { id: 'profile', label: 'M5 Profile' },
  { id: 'calculator', label: 'PSR Calculator' },
];

export function TopBar({ activeTab, onSelectTab, onCopyDiagram, copied }: TopBarProps) {
  return (
    <header className="border-b border-slate-800 bg-[#0B111E]">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-8 gap-y-2.5 px-4 py-3 sm:px-6 md:flex-nowrap">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('diagram');
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
        >
          PSR Trade Desk
        </a>

        <nav
          aria-label="Primary sections"
          className="order-last flex w-full items-center justify-between gap-4 border-t border-slate-800/80 pt-2 md:order-none md:w-auto md:justify-center md:gap-6 md:border-t-0 md:pt-0"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                  isActive
                    ? 'text-sky-400'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[12px] h-0.5 bg-sky-400 md:-bottom-[13px]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onCopyDiagram}
            className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-medium text-slate-100 transition-colors hover:border-slate-600 hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>Copied Diagram</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
                <span>Copy Diagram</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
