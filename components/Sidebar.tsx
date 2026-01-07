import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const NavItem = ({ to, icon, label, active }: { to: string, icon: string, label: string, active: boolean }) => (
  <Link
    to={to}
    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
      active 
        ? 'bg-primary/10 text-primary font-medium' 
        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
    }`}
  >
    <span className="material-icons-round text-xl">{icon}</span>
    <span>{label}</span>
  </Link>
);

export const Sidebar = () => {
  const location = useLocation();

  return (
    <aside className="w-64 bg-white border-r border-slate-200 h-screen fixed left-0 top-0 flex flex-col z-10">
      <div className="p-6">
        <div className="flex items-center gap-2">
            <span className="material-icons-round text-primary text-3xl">account_balance_wallet</span>
            <h1 className="text-xl font-bold text-slate-800">InvestPro</h1>
        </div>
      </div>
      
      <nav className="flex-1 px-4 space-y-1">
        <NavItem to="/" icon="dashboard" label="资产概览" active={location.pathname === '/'} />
        <NavItem to="/portfolio" icon="pie_chart" label="持仓管理" active={location.pathname === '/portfolio'} />
        <NavItem to="/import" icon="auto_awesome" label="智能导入" active={location.pathname === '/import'} />
        <NavItem to="/settings" icon="settings" label="数据设置" active={location.pathname === '/settings'} />
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div className="text-xs text-slate-400 text-center">
          &copy; 2024 InvestPro AI
        </div>
      </div>
    </aside>
  );
};