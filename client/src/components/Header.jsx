import React, { useState, useEffect } from 'react';

const Header = ({ user, onLogout }) => {
    const [isDark, setIsDark] = useState(
        document.documentElement.classList.contains('dark')
    );

    const toggleTheme = () => {
        if (isDark) {
            document.documentElement.classList.remove('dark');
            setIsDark(false);
        } else {
            document.documentElement.classList.add('dark');
            setIsDark(true);
        }
    };

    return (
        <header className="sticky top-0 z-10 backdrop-blur-md bg-background-light/80 dark:bg-background-dark/80 border-b border-primary/10 px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
                <div className="relative">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
                    <input
                        className="bg-neutral-light dark:bg-neutral-dark border-none focus:ring-1 focus:ring-primary rounded-lg pl-10 pr-4 py-2 w-64 text-sm text-slate-100"
                        placeholder="Search tasks..."
                        type="text"
                    />
                </div>
            </div>

            <div className="flex items-center gap-6">
                <div className="flex gap-4">
                    <button
                        onClick={toggleTheme}
                        className="size-10 rounded-full flex items-center justify-center text-slate-400 hover:bg-primary/10 hover:text-primary transition-colors"
                        title="Toggle Theme"
                    >
                        <span className="material-symbols-outlined">{isDark ? 'light_mode' : 'dark_mode'}</span>
                    </button>
                    <button className="size-10 rounded-full flex items-center justify-center text-slate-400 hover:bg-primary/10 hover:text-primary transition-colors">
                        <span className="material-symbols-outlined">notifications</span>
                    </button>
                    <button className="size-10 rounded-full flex items-center justify-center text-slate-400 hover:bg-primary/10 hover:text-primary transition-colors">
                        <span className="material-symbols-outlined">chat_bubble</span>
                    </button>
                </div>

                <div className="h-8 w-[1px] bg-primary/20"></div>

                <div className="flex items-center gap-3">
                    <div className="text-right">
                        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{user?.name || 'User'}</p>
                        <p className="text-[10px] text-slate-500 font-medium cursor-pointer hover:text-primary transition-colors" onClick={onLogout}>
                            Logout
                        </p>
                    </div>
                    <div className="size-10 rounded-xl bg-gradient-to-r from-primary to-accent-pink flex items-center justify-center text-white font-bold ring-2 ring-primary/20 cursor-pointer overflow-hidden">
                        {user?.avatar ? (
                            <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                            user?.name?.charAt(0).toUpperCase() || 'U'
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
