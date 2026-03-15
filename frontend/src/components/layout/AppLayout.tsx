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
    <div
      className={`flex h-screen bg-white dark:bg-gray-900 ${effectiveTheme}`}
    >
      {/* Sidebar */}
      {sidebar && (
        <aside
          className={`
            fixed inset-y-0 left-0 z-30 w-72 bg-gray-50 dark:bg-gray-800
            border-r border-gray-200 dark:border-gray-700
            transform transition-transform duration-300 ease-in-out
            ${sidebarCollapsed ? '-translate-x-full' : 'translate-x-0'}
            lg:relative lg:translate-x-0
            ${sidebarCollapsed ? 'lg:w-0 lg:overflow-hidden' : 'lg:w-72'}
          `}
        >
          <div className="flex h-full flex-col">
            {sidebar}
          </div>
        </aside>
      )}

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        {header && (
          <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            {header}
          </header>
        )}

        {/* Main content area */}
        <main className="flex-1 overflow-hidden">
          {children}
        </main>
      </div>

      {/* Sidebar backdrop for mobile */}
      {!sidebarCollapsed && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => {
            // This will be handled by parent component
            const event = new CustomEvent('closeSidebar');
            window.dispatchEvent(event);
          }}
        />
      )}
    </div>
  );
}
