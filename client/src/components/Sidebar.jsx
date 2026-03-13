import React from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar = ({ onMenuClick }) => {
    const menuItems = [
        { id: 'dashboard', icon: 'dashboard', label: 'Dashboard', to: '/dashboard' },
        { id: 'projects', icon: 'folder', label: 'Projects', to: '/projects' },
        { id: 'tasks', icon: 'task_alt', label: 'Tasks', to: '/tasks' },
    ];

    const workspaceItems = [
        { id: 'analytics', icon: 'insights', label: 'Analytics', to: '/analytics' },
        { id: 'team', icon: 'group', label: 'Team', to: '/team' },
        { id: 'calendar', icon: 'calendar_month', label: 'Calendar', to: '/calendar' },
    ];

    const renderNavItem = (item) => {
        return (
            <NavLink
                key={item.id}
                to={item.to}
                onClick={onMenuClick}
                className={({ isActive }) => `flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all ${isActive
                    ? 'bg-primary/10 text-primary border border-primary/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-primary/5 hover:text-primary border border-transparent'
                    }`}
            >
                {({ isActive }) => (
                    <>
                        <span className="material-symbols-outlined">{item.icon}</span>
                        <span className={`text-sm ${isActive ? 'font-semibold' : 'font-medium'}`}>{item.label}</span>
                    </>
                )}
            </NavLink>
        );
    };

    return (
        <aside className="w-64 border-r border-primary/10 bg-background-light dark:bg-background-dark/50 flex flex-col h-screen sticky top-0">
            <div className="p-6 flex items-center gap-3">
                <div className="size-10 rounded-xl bg-gradient-to-tr from-primary to-accent-pink flex items-center justify-center text-white shadow-lg shadow-primary/20">
                    <span className="material-symbols-outlined">auto_awesome</span>
                </div>
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">TaskFlow</h1>
                    <p className="text-xs font-medium text-primary uppercase tracking-wider">Premium</p>
                </div>
            </div>

            <nav className="flex-1 px-4 space-y-1 mt-4">
                {menuItems.map(renderNavItem)}

                <div className="mt-8 mb-2 px-3 text-xs font-bold text-slate-400 uppercase tracking-widest">Workspace</div>
                {workspaceItems.map(renderNavItem)}
            </nav>

            <div className="p-4 border-t border-primary/10">
                <NavLink
                    to="/settings"
                    onClick={onMenuClick}
                    className={({ isActive }) => `flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all ${isActive
                        ? 'bg-primary/10 text-primary border border-primary/20'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-primary/5 hover:text-primary border border-transparent'
                        }`}
                >
                    {({ isActive }) => (
                        <>
                            <span className="material-symbols-outlined">settings</span>
                            <span className={`text-sm ${isActive ? 'font-semibold' : 'font-medium'}`}>Settings</span>
                        </>
                    )}
                </NavLink>

                <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-neutral-dark to-background-dark border border-primary/20">
                    <p className="text-xs text-slate-400 mb-2">Storage usage</p>
                    <div className="w-full h-1.5 bg-slate-700 rounded-full mb-2">
                        <div className="h-full bg-primary rounded-full w-3/4"></div>
                    </div>
                    <p className="text-[10px] text-slate-500">75% of 10GB used</p>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
