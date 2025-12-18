
import React from 'react';
import { ViewMode } from '../types';

interface SidebarProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange }) => {
  const navItems = [
    { id: ViewMode.OVERVIEW, label: 'Master Dashboard', icon: '📊' },
    { id: ViewMode.DISTRICT_DETAIL, label: 'District Reports', icon: '🏘️' },
    { id: ViewMode.AI_INSIGHTS, label: 'AI Intelligence', icon: '✨' },
    { id: ViewMode.DATA_SOURCE, label: 'Sheet Connect', icon: '📁' },
  ];

  return (
    <div className="w-64 bg-slate-900 h-screen fixed left-0 top-0 text-white flex flex-col">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-xl font-bold tracking-tight">DistrictFlow</h1>
        <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest">Master Control</p>
      </div>
      
      <nav className="flex-1 mt-6 px-4 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
              currentView === item.id 
                ? 'bg-indigo-600 text-white shadow-lg' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 border-t border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-bold">DM</div>
          <div>
            <p className="text-sm font-medium">District Manager</p>
            <p className="text-xs text-slate-500">Active Session</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
