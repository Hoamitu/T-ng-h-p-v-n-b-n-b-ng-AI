import React from 'react';
import { FileText, Settings, LayoutGrid, Zap } from 'lucide-react';

interface Props {
  onOpenSettings: () => void;
  isConnected?: boolean;
}

const Header: React.FC<Props> = ({ onOpenSettings, isConnected }) => {
  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-indigo-100 sticky top-0 z-40 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo Section */}
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="bg-gradient-to-br from-primary to-blue-600 p-2.5 rounded-xl shadow-lg shadow-blue-900/20 group-hover:shadow-blue-900/30 transition-all duration-300">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800 tracking-tight group-hover:text-primary transition-colors">
                Văn Thư <span className="text-primary">AI Pro</span>
              </h1>
              <p className="text-[11px] text-slate-500 font-medium uppercase tracking-wider">Hệ thống quản lý văn bản thông minh</p>
            </div>
          </div>

          {/* Actions Section */}
          <div className="flex items-center gap-3 md:gap-5">
            <nav className="hidden md:flex items-center gap-2">
              <button className="text-slate-600 hover:text-primary hover:bg-blue-50 px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all">
                <LayoutGrid className="w-4 h-4" /> 
                Bảng theo dõi
              </button>
              <button 
                onClick={onOpenSettings}
                className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all border 
                  ${isConnected 
                    ? 'text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100' 
                    : 'text-slate-600 border-transparent hover:text-primary hover:bg-blue-50'
                  }`}
              >
                {isConnected ? <Zap className="w-4 h-4 fill-current" /> : <Settings className="w-4 h-4" />}
                {isConnected ? 'Đã kết nối Sheet' : 'Cấu hình Sheet'}
              </button>
            </nav>

            <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-md ring-2 ring-white cursor-pointer hover:ring-indigo-100 transition-all">
              MT
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;