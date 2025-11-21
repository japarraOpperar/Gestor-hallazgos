import React, { useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { FindingForm } from './components/FindingForm';
import { ActionPlanManager } from './components/ActionPlanManager';
import { LayoutDashboard, PlusCircle, ListTodo } from 'lucide-react';

type View = 'dashboard' | 'create_finding' | 'manage_plans';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'create_finding':
        return <FindingForm onSuccess={() => setCurrentView('dashboard')} />;
      case 'manage_plans':
        return <ActionPlanManager />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      {/* Header Navigation */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <span className="text-xl font-bold text-gray-800 tracking-tight">
                Gestión Operacional
              </span>
            </div>
            <nav className="flex space-x-4 items-center">
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`inline-flex items-center px-3 py-2 border-b-2 text-sm font-medium transition-colors duration-150 ${
                  currentView === 'dashboard'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 mr-2" />
                Dashboard
              </button>
              <button
                onClick={() => setCurrentView('create_finding')}
                className={`inline-flex items-center px-3 py-2 border-b-2 text-sm font-medium transition-colors duration-150 ${
                  currentView === 'create_finding'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <PlusCircle className="w-4 h-4 mr-2" />
                Crear Hallazgo
              </button>
              <button
                onClick={() => setCurrentView('manage_plans')}
                className={`inline-flex items-center px-3 py-2 border-b-2 text-sm font-medium transition-colors duration-150 ${
                  currentView === 'manage_plans'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <ListTodo className="w-4 h-4 mr-2" />
                Planes de Acción
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t">
        <div className="max-w-7xl mx-auto py-6 px-4 overflow-hidden sm:px-6 lg:px-8">
          <p className="mt-1 text-center text-sm text-gray-400">
            &copy; {new Date().getFullYear()} Sistema de Gestión de Hallazgos. ID Base de Datos: 1T7R...
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
