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
    <div className="flex flex-col gap-1 p-2 border-t border-gray-200 dark:border-gray-700">
      {panels.map((panel) => (
        <button
          key={panel.id}
          onClick={() => onPanelChange(panel.id === activePanel ? null : panel.id)}
          className={`
            flex items-center gap-3 px-3 py-2 rounded-lg
            transition-colors
            ${
              activePanel === panel.id
                ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
            }
          `}
          aria-label={`Switch to ${panel.label} panel`}
        >
          <panel.icon className="w-5 h-5" />
          <span className="text-sm font-medium">{panel.label}</span>
        </button>
      ))}
    </div>
  );
}
