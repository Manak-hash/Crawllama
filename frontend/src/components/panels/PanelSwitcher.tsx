import { MessageSquare, Database, Settings, Activity } from 'lucide-react';

type PanelType = 'chat' | 'memory' | 'settings' | 'health' | null;

interface PanelSwitcherProps {
  activePanel: PanelType;
  onPanelChange: (panel: PanelType) => void;
}

export function PanelSwitcher({ activePanel, onPanelChange }: PanelSwitcherProps) {
  const panels = [
    { id: 'chat' as const, icon: MessageSquare, label: 'Chat' },
    { id: 'memory' as const, icon: Database, label: 'Memory' },
    { id: 'health' as const, icon: Activity, label: 'Health' },
    { id: 'settings' as const, icon: Settings, label: 'Settings' },
  ];

  return (
    <>
      {/* Desktop sidebar panel switcher */}
      <div className="hidden lg:flex flex-col gap-1 p-2 border-t border-slate-200 dark:border-slate-700">
        {panels.map((panel) => (
          <button
            key={panel.id}
            onClick={() => onPanelChange(panel.id === activePanel ? null : panel.id)}
            className={`
              flex items-center gap-3 px-3 py-2 rounded-lg
              transition-colors
              ${
                activePanel === panel.id
                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                  : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
              }
            `}
            aria-label={`Switch to ${panel.label} panel`}
          >
            <panel.icon className="w-5 h-5" />
            <span className="text-sm font-medium">{panel.label}</span>
          </button>
        ))}
      </div>

      {/* Mobile bottom navigation */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 z-40 pb-safe">
        <div className="flex justify-around py-2">
          {panels.map((panel) => (
            <button
              key={panel.id}
              onClick={() => onPanelChange(panel.id === activePanel ? null : panel.id)}
              className={`
                flex flex-col items-center p-2 rounded-lg transition-colors min-w-[64px]
                ${
                  activePanel === panel.id
                    ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }
              `}
              aria-label={`Switch to ${panel.label} panel`}
            >
              <panel.icon className="w-5 h-5" />
              <span className="text-[10px] mt-1 font-medium">{panel.label}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
