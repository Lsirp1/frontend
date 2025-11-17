import React from 'react';
import { Layout, LogIn, LogOut, User } from 'lucide-react';

const Navigation = ({ currentView, setCurrentView, setSelectedProject, user, onLogout, onLoginClick }) => {
  const handleViewChange = (view) => {
    setCurrentView(view);
    setSelectedProject(null);
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Layout className="w-8 h-8 text-blue-600" />
            <span className="ml-2 text-xl font-bold text-gray-900">ETS IV&V Portal</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <button
              onClick={() => handleViewChange('public')}
              className={`px-4 py-2 rounded-lg font-medium ${
                currentView === 'public' 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Public View
            </button>

            {user && (user.role === 'vendor' || user.role === 'admin') && (
              <button
                onClick={() => handleViewChange('vendor')}
                className={`px-4 py-2 rounded-lg font-medium ${
                  currentView === 'vendor' 
                    ? 'bg-blue-600 text-white' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Vendor Portal
              </button>
            )}

            {user && user.role === 'admin' && (
              <button
                onClick={() => handleViewChange('admin')}
                className={`px-4 py-2 rounded-lg font-medium ${
                  currentView === 'admin' 
                    ? 'bg-blue-600 text-white' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Admin Dashboard
              </button>
            )}

            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg">
                  <User className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700">{user.name}</span>
                  <span className="text-xs text-gray-500">({user.role})</span>
                </div>
                <button
                  onClick={onLogout}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={onLoginClick}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                <LogIn className="w-4 h-4" />
                Login
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;