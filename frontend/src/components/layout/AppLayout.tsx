import type { ReactNode } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

interface AppLayoutProps {
  children: ReactNode;
  sidebar?: ReactNode;
  header?: ReactNode;
  sidebarCollapsed?: boolean;
}

export function AppLayout({
  children,
  sidebar,
  header,
  sidebarCollapsed = false,
}: AppLayoutProps) {
  const { effectiveTheme } = useTheme();

  return (
    <div className={`flex h-screen bg-slate-50 dark:bg-slate-950 ${effectiveTheme}`}>
      {/* Mobile sidebar - overlay */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-30
          bg-white dark:bg-slate-900
          border-r border-slate-200 dark:border-slate-800
          transform transition-transform duration-300 ease-in-out
          w-80
          ${sidebarCollapsed ? '-translate-x-full' : 'translate-x-0'}
          lg:hidden
        `}
      >
        <div className="flex h-full flex-col">
          {sidebar}
        </div>
      </aside>

      {/* Desktop sidebar */}
      <aside
        className={`
          hidden lg:flex flex-col
          bg-white dark:bg-slate-900
          border-r border-slate-200 dark:border-slate-800
          transition-all duration-300 ease-in-out
          ${sidebarCollapsed ? 'w-0 overflow-hidden' : 'w-80 xl:w-96'}
        `}
      >
        <div className="flex h-full flex-col">
          {sidebar}
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden w-full min-w-0">
        {/* Header */}
        {header && (
          <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0">
            {header}
          </header>
        )}

        {/* Main content area */}
        <main className="flex-1 overflow-hidden relative">
          {children}
        </main>
      </div>

      {/* Mobile sidebar backdrop */}
      {!sidebarCollapsed && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-20 lg:hidden animate-fade-in"
          onClick={() => {
            const event = new CustomEvent('closeSidebar');
            window.dispatchEvent(event);
          }}
        />
      )}
    </div>
  );
}
