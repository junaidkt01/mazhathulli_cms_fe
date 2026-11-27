import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { Dashboard } from './pages/Dashboard';
import { OrdersManager } from './pages/OrdersManager';
import { BooksManager } from './pages/BooksManager';
import { DropletManager } from './pages/DropletManager';
import { MagazineManager } from './pages/MagazineManager';
import { CoursesManager } from './pages/CoursesManager';
import { AwardsManager } from './pages/AwardsManager';
import { EnquiriesManager } from './pages/EnquiriesManager';
import { Settings } from './pages/Settings';
import { Login } from './pages/Login';

const MainLayout: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('dashboard');

  if (!isAuthenticated) {
    return <Login />;
  }

  const renderContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return <Dashboard onNavigate={(tab) => setCurrentTab(tab)} />;
      case 'orders':
        return <OrdersManager />;
      case 'books':
        return <BooksManager />;
      case 'droplet':
        return <DropletManager />;
      case 'magazine':
        return <MagazineManager />;
      case 'courses':
        return <CoursesManager />;
      case 'awards':
        return <AwardsManager />;
      case 'enquiries':
        return <EnquiriesManager />;
      case 'settings':
        return <Settings />;
      default:
        return (
          <div className="p-8">
            <h1 className="text-xl font-bold capitalize text-slate-800">{currentTab} Module</h1>
            <p className="text-xs text-slate-500 mt-1">Management interface under active development.</p>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 minute
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MainLayout />
      </AuthProvider>
    </QueryClientProvider>
  );
}
