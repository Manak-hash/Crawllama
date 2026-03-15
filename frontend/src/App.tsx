import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { HealthProvider } from '@/contexts/HealthContext';
import { AppLayout } from '@/components/layout/AppLayout';
import { Header } from '@/components/layout/Header';
import { StatusBar } from '@/components/layout/StatusBar';
import { ConversationList } from '@/components/chat/ConversationList';
import { ChatArea } from '@/components/chat/ChatArea';
import { PanelSwitcher } from '@/components/panels/PanelSwitcher';
import { MemoryPanel } from '@/components/panels/MemoryPanel';
import { SettingsPanel } from '@/components/panels/SettingsPanel';
import { HealthDashboard } from '@/components/panels/HealthDashboard';
import { LoginModal } from '@/components/auth/LoginModal';
import { useLocalStorage } from '@/hooks/useLocalStorage';

type PanelType = 'chat' | 'memory' | 'settings' | 'health' | null;

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useLocalStorage('sidebar-collapsed', false);
  const [activePanel, setActivePanel] = useState<PanelType>('chat');

  const handleToggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const handleSidebarClose = () => {
    setSidebarCollapsed(true);
  };

  useEffect(() => {
    window.addEventListener('closeSidebar', handleSidebarClose);
    return () => window.removeEventListener('closeSidebar', handleSidebarClose);
  }, [sidebarCollapsed]);

  // Show login modal when not authenticated
  const showLoginModal = !isLoading && !isAuthenticated;

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-white dark:bg-gray-900">
        <div className="text-center">
          <img src="/logo.ico" alt="CrawlLama" className="w-16 h-16 mx-auto mb-4" />
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Connecting to CrawlLama server...
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500 mt-2">
            Make sure the backend is running on port 8000
          </p>
        </div>
      </div>
    );
  }

  // Not authenticated - show login modal
  if (!isAuthenticated) {
    return (
      <>
        <div className="flex items-center justify-center h-screen bg-gray-100 dark:bg-gray-900">
          <div className="text-center">
            <img src="/logo.ico" alt="CrawlLama" className="w-20 h-20 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              CrawlLama
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              AI-Powered OSINT Assistant
            </p>
          </div>
        </div>
        <LoginModal
          isOpen={true}
          onClose={() => {}}
        />
      </>
    );
  }

  const renderPanel = () => {
    switch (activePanel) {
      case 'memory':
        return <MemoryPanel />;
      case 'settings':
        return <SettingsPanel />;
      case 'health':
        return <HealthDashboard />;
      default:
        return <ChatArea />;
    }
  };

  return (
    <>
      <AppLayout
        sidebar={
          <>
            <ConversationList />
            <PanelSwitcher
              activePanel={activePanel}
              onPanelChange={setActivePanel}
            />
          </>
        }
        header={
          <Header
            onToggleSidebar={handleToggleSidebar}
            sidebarCollapsed={sidebarCollapsed}
          />
        }
        sidebarCollapsed={sidebarCollapsed}
      >
        <div className="flex flex-col h-full">
          <div className="flex-1 overflow-hidden">
            {renderPanel()}
          </div>
          <StatusBar />
        </div>
      </AppLayout>
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HealthProvider>
          <AppContent />
        </HealthProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
