import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Settings = () => {
    const { user, dispatch } = useAuth();
    const navigate = useNavigate();
    const [profileData, setProfileData] = useState({ name: '', email: '', avatar: '' });
    const [preferences, setPreferences] = useState({ language: 'English (US)', notifications: { email: true, desktop: false, taskReminders: true } });
    const [theme, setTheme] = useState('DEEP_PURPLE');
    const [workspace, setWorkspace] = useState({ allowMemberInvites: true, publicVisibility: false });
    const [isLoading, setIsLoading] = useState(true);

    // States for password modal
    const [showPwdModal, setShowPwdModal] = useState(false);
    const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [pwdError, setPwdError] = useState('');

    // State for delete modal
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteConfirmText, setDeleteConfirmText] = useState('');

    // Toast
    const [toastMessage, setToastMessage] = useState('');
    const fileInputRef = useRef(null);

    useEffect(() => {
        fetchSettings();
    }, []);

    const showToast = (msg) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(''), 3000);
    };

    const fetchSettings = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/settings/profile', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setProfileData({ name: data.name, email: data.email, avatar: data.avatar || '' });
                setPreferences({
                    language: data.language || 'English (US)',
                    notifications: data.notifications || { email: true, desktop: false, taskReminders: true }
                });
                setTheme(data.theme || 'DEEP_PURPLE');
                setWorkspace(data.workspace || { allowMemberInvites: true, publicVisibility: false });
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleProfileSave = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/settings/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(profileData)
            });
            if (res.ok) {
                const updatedUser = await res.json();
                dispatch({ type: 'SET_USER', payload: updatedUser });
                showToast('Profile updated successfully');
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleAvatarUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const token = localStorage.getItem('token');
        const formData = new FormData();
        formData.append('avatar', file);

        try {
            const res = await fetch('/api/settings/upload-avatar', {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: formData
            });
            if (res.ok) {
                const data = await res.json();
                setProfileData({ ...profileData, avatar: data.url });
                showToast('Avatar uploaded successfully');
            }
        } catch (error) {
            console.error('Failed to upload avatar', error);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (pwdForm.newPassword !== pwdForm.confirmPassword) {
            return setPwdError('Passwords do not match');
        }
        if (pwdForm.newPassword.length < 6) {
            return setPwdError('New password must be at least 6 characters');
        }

        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/settings/change-password', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ currentPassword: pwdForm.currentPassword, newPassword: pwdForm.newPassword })
            });
            if (res.ok) {
                setShowPwdModal(false);
                setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                showToast('Password updated');
            } else {
                const errorData = await res.json();
                setPwdError(errorData.message);
            }
        } catch (error) {
            setPwdError('An error occurred');
        }
    };

    const toggleNotification = async (key) => {
        const updatedPrefs = { ...preferences, notifications: { ...preferences.notifications, [key]: !preferences.notifications[key] } };
        setPreferences(updatedPrefs);

        try {
            const token = localStorage.getItem('token');
            await fetch('/api/settings/preferences', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ notifications: updatedPrefs.notifications })
            });
        } catch (err) {
            console.error(err);
        }
    };

    const applyTheme = async (newTheme) => {
        setTheme(newTheme);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/settings/theme', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ theme: newTheme })
            });
            if (res.ok) {
                dispatch({ type: 'SET_USER', payload: await res.json() });
                showToast('Theme updated');
            }
        } catch (err) {
            console.error(err);
        }
    };

    const toggleWorkspaceSetting = async (key) => {
        const updatedWorkspace = { ...workspace, [key]: !workspace[key] };
        setWorkspace(updatedWorkspace);

        try {
            const token = localStorage.getItem('token');
            await fetch('/api/settings/workspace', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(updatedWorkspace)
            });
        } catch (err) {
            console.error(err);
        }
    };

    const handleDeleteWorkspace = async () => {
        if (deleteConfirmText !== 'TaskFlow') return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/settings/workspace', {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                navigate('/dashboard'); // Kick out
            }
        } catch (err) {
            console.error(err);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-8 h-full text-slate-500">
                <span className="material-symbols-outlined animate-spin text-4xl text-primary/30">autorenew</span>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-[1000px] mx-auto w-full flex flex-col gap-10 relative">
            {toastMessage && (
                <div className="fixed bottom-6 right-6 bg-green-500 text-white px-6 py-3 rounded-xl shadow-2xl font-bold flex items-center gap-2 z-50 animate-bounce">
                    <span className="material-symbols-outlined text-[18px]">check_circle</span>
                    {toastMessage}
                </div>
            )}

            {/* Overall Header */}
            <div className="flex justify-between items-center border-b border-primary/10 pb-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Settings</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm font-medium">Manage your account and workspace preferences.</p>
                </div>
                <button onClick={handleProfileSave} className="px-6 py-2.5 bg-primary hover:bg-primary/90 text-white font-bold text-sm rounded-xl shadow-lg shadow-primary/30 transition-all flex items-center gap-2">
                    Save Changes
                </button>
            </div>

            {/* 1. Profile Section */}
            <div className="flex flex-col gap-6">
                <h2 className="text-sm font-black text-[#bc06f9] uppercase tracking-widest flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">person</span> Profile
                </h2>

                <div className="bg-background-light dark:bg-[#180828] border border-primary/10 rounded-2xl p-6 shadow-sm">

                    {/* Avatar logic */}
                    <div className="flex items-center gap-6 mb-8 border-b border-white/5 pb-8">
                        <div className="size-24 rounded-full bg-slate-200 dark:bg-white/10 flex items-center justify-center border-4 border-[#1e1325] text-4xl font-black text-[#bc06f9] relative group overflow-hidden">
                            {profileData.avatar ? (
                                <img src={profileData.avatar} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <div className="bg-white/90 w-full h-full flex flex-col items-center justify-end">
                                    <div className="size-8 rounded-full bg-slate-300 mb-1"></div>
                                    <div className="w-16 h-10 rounded-t-full bg-slate-300"></div>
                                </div>
                            )}
                        </div>
                        <div>
                            <h3 className="text-white font-bold mb-1 w-full max-w-[300px]">Profile Photo</h3>
                            <p className="text-xs text-slate-400 mb-3 font-medium">Update your avatar to be recognized easily.</p>
                            <div className="flex gap-3">
                                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarUpload} />
                                <button onClick={() => fileInputRef.current?.click()} className="px-4 py-1.5 bg-[#bc06f9] hover:bg-[#c932f9] text-white rounded-lg text-xs font-bold transition-colors shadow-lg shadow-[#bc06f9]/20">Upload New</button>
                                <button onClick={() => setProfileData({ ...profileData, avatar: '' })} className="px-4 py-1.5 bg-white/5 hover:bg-white/10 text-white rounded-lg text-xs font-bold transition-colors">Remove</button>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-[10px] uppercase font-black tracking-widest text-slate-500 mb-2 mt-2">Full Name</label>
                            <input type="text" value={profileData.name} onChange={e => setProfileData({ ...profileData, name: e.target.value })} className="w-full bg-black/20 border border-primary/10 rounded-xl px-4 py-3 text-white focus:border-primary/50 outline-none transition-colors text-sm font-medium" />
                        </div>
                        <div>
                            <label className="block text-[10px] uppercase font-black tracking-widest text-slate-500 mb-2 mt-2">Email Address</label>
                            <input type="email" value={profileData.email} onChange={e => setProfileData({ ...profileData, email: e.target.value })} className="w-full bg-black/20 border border-primary/10 rounded-xl px-4 py-3 text-white focus:border-primary/50 outline-none transition-colors text-sm font-medium" />
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. Account Section */}
            <div className="flex flex-col gap-6">
                <h2 className="text-sm font-black text-[#bc06f9] uppercase tracking-widest flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">manage_accounts</span> Account
                </h2>

                <div className="bg-background-light dark:bg-[#180828] border border-primary/10 rounded-2xl p-6 shadow-sm">

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        {/* Left side: Credentials & Locale */}
                        <div className="space-y-6">
                            <div>
                                <label className="block text-[10px] uppercase font-black tracking-widest text-slate-500 mb-2 mt-2">Password</label>
                                <div className="relative">
                                    <input type="password" disabled value="••••••••••••" className="w-full bg-black/20 border border-primary/10 rounded-xl px-4 py-3 text-white outline-none text-sm font-medium cursor-not-allowed" />
                                    <button onClick={() => setShowPwdModal(true)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#bc06f9] hover:text-white transition-colors">Change Password</button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] uppercase font-black tracking-widest text-slate-500 mb-2 mt-2">Language</label>
                                <select value={preferences.language} onChange={e => setPreferences({ ...preferences, language: e.target.value })} className="w-full bg-black/20 border border-primary/10 rounded-xl px-4 py-3 text-white focus:border-primary/50 outline-none transition-colors text-sm font-medium appearance-none">
                                    <option value="English (US)">English (US)</option>
                                    <option value="Spanish (ES)">Spanish (ES)</option>
                                    <option value="French (FR)">French (FR)</option>
                                </select>
                            </div>
                        </div>

                        {/* Right side: Notifications */}
                        <div>
                            <label className="block text-[10px] uppercase font-black tracking-widest text-slate-500 mb-4 mt-2">Notification Toggles</label>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-bold text-white">Email notifications</span>
                                    <button onClick={() => toggleNotification('email')} className={`w-10 h-5 rounded-full relative transition-colors ${preferences.notifications.email ? 'bg-[#bc06f9]' : 'bg-slate-700'}`}>
                                        <div className={`absolute top-0.5 bottom-0.5 w-4 bg-white rounded-full transition-all ${preferences.notifications.email ? 'left-[22px]' : 'left-0.5'}`}></div>
                                    </button>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-bold text-white">Desktop push</span>
                                    <button onClick={() => toggleNotification('desktop')} className={`w-10 h-5 rounded-full relative transition-colors ${preferences.notifications.desktop ? 'bg-[#bc06f9]' : 'bg-slate-700'}`}>
                                        <div className={`absolute top-0.5 bottom-0.5 w-4 bg-white rounded-full transition-all ${preferences.notifications.desktop ? 'left-[22px]' : 'left-0.5'}`}></div>
                                    </button>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-bold text-white">Task reminders</span>
                                    <button onClick={() => toggleNotification('taskReminders')} className={`w-10 h-5 rounded-full relative transition-colors ${preferences.notifications.taskReminders ? 'bg-[#bc06f9]' : 'bg-slate-700'}`}>
                                        <div className={`absolute top-0.5 bottom-0.5 w-4 bg-white rounded-full transition-all ${preferences.notifications.taskReminders ? 'left-[22px]' : 'left-0.5'}`}></div>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. Workspace Section */}
            <div className="flex flex-col gap-6">
                <h2 className="text-sm font-black text-[#bc06f9] uppercase tracking-widest flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px]">category</span> Workspace
                </h2>

                <div className="bg-background-light dark:bg-[#180828] border border-primary/10 rounded-2xl p-6 shadow-sm flex flex-col gap-8">

                    {/* Theme Selection */}
                    <div>
                        <label className="block text-[10px] uppercase font-black tracking-widest text-slate-500 mb-4">Theme Selection</label>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div onClick={() => applyTheme('DEEP_PURPLE')} className={`border-2 rounded-xl p-3 cursor-pointer transition-all relative overflow-hidden group ${theme === 'DEEP_PURPLE' ? 'border-[#bc06f9]' : 'border-slate-800 hover:border-slate-600'}`}>
                                <div className="h-16 w-full bg-[#180828] rounded-lg border border-[#bc06f9]/20 mb-3 flex items-center justify-center">
                                    <div className="w-20 h-4 bg-[#bc06f9]/20 rounded-md border border-[#bc06f9]/40"></div>
                                </div>
                                <p className="text-[10px] font-black tracking-widest text-center text-white uppercase">Deep Purple (Dark)</p>
                                {theme === 'DEEP_PURPLE' && <div className="absolute top-2 right-2 size-4 rounded-full bg-[#bc06f9] text-white flex items-center justify-center"><span className="material-symbols-outlined text-[12px] font-bold">check</span></div>}
                            </div>

                            <div onClick={() => applyTheme('SNOW_WHITE')} className={`border-2 rounded-xl p-3 cursor-pointer transition-all relative overflow-hidden group bg-white ${theme === 'SNOW_WHITE' ? 'border-blue-500' : 'border-slate-300 hover:border-slate-400'}`}>
                                <div className="h-16 w-full bg-slate-50 rounded-lg border border-slate-200 mb-3 flex items-center justify-center">
                                    <div className="w-20 h-4 bg-blue-100 rounded-md border border-blue-200"></div>
                                </div>
                                <p className="text-[10px] font-black tracking-widest text-center text-slate-900 uppercase">Snow White (Light)</p>
                                {theme === 'SNOW_WHITE' && <div className="absolute top-2 right-2 size-4 rounded-full bg-blue-500 text-white flex items-center justify-center"><span className="material-symbols-outlined text-[12px] font-bold">check</span></div>}
                            </div>

                            <div onClick={() => applyTheme('MIDNIGHT')} className={`border-2 rounded-xl p-3 cursor-pointer transition-all relative overflow-hidden group ${theme === 'MIDNIGHT' ? 'border-cyan-500' : 'border-slate-800 hover:border-slate-600'}`}>
                                <div className="h-16 w-full bg-black rounded-lg border border-slate-800 mb-3 flex items-center justify-center">
                                    <div className="w-20 h-4 bg-slate-800 rounded-md border border-slate-700"></div>
                                </div>
                                <p className="text-[10px] font-black tracking-widest text-center text-white uppercase">Midnight (OLED)</p>
                                {theme === 'MIDNIGHT' && <div className="absolute top-2 right-2 size-4 rounded-full bg-cyan-500 text-white flex items-center justify-center"><span className="material-symbols-outlined text-[12px] font-bold">check</span></div>}
                            </div>
                        </div>
                    </div>

                    <div className="h-px bg-white/5 w-full"></div>

                    {/* Team Permissions */}
                    <div>
                        <div className="flex justify-between items-end mb-4">
                            <label className="block text-[10px] uppercase font-black tracking-widest text-slate-500">Team Member Permissions</label>
                            <button className="text-[10px] font-black tracking-widest text-[#bc06f9] hover:underline uppercase">Manage All</button>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center bg-black/20 p-4 rounded-xl border border-white/5">
                                <div className="flex items-center gap-4">
                                    <span className="material-symbols-outlined text-slate-400">group_add</span>
                                    <div>
                                        <span className="text-sm font-bold text-white block">Allow members to invite guests</span>
                                        <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500">Guests will only see assigned projects</span>
                                    </div>
                                </div>
                                <button onClick={() => toggleWorkspaceSetting('allowMemberInvites')} className={`w-10 h-5 rounded-full relative transition-colors ${workspace.allowMemberInvites ? 'bg-[#bc06f9]' : 'bg-slate-700'}`}>
                                    <div className={`absolute top-0.5 bottom-0.5 w-4 bg-white rounded-full transition-all ${workspace.allowMemberInvites ? 'left-[22px]' : 'left-0.5'}`}></div>
                                </button>
                            </div>

                            <div className="flex justify-between items-center bg-black/20 p-4 rounded-xl border border-white/5">
                                <div className="flex items-center gap-4">
                                    <span className="material-symbols-outlined text-slate-400">visibility</span>
                                    <div>
                                        <span className="text-sm font-bold text-white block">Workspace public visibility</span>
                                        <span className="text-[10px] uppercase tracking-widest font-bold text-slate-500">Makes workspace searchable by team domain</span>
                                    </div>
                                </div>
                                <button onClick={() => toggleWorkspaceSetting('publicVisibility')} className={`w-10 h-5 rounded-full relative transition-colors ${workspace.publicVisibility ? 'bg-[#bc06f9]' : 'bg-slate-700'}`}>
                                    <div className={`absolute top-0.5 bottom-0.5 w-4 bg-white rounded-full transition-all ${workspace.publicVisibility ? 'left-[22px]' : 'left-0.5'}`}></div>
                                </button>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* Delete Section */}
            <div className="mt-8 border border-red-500/30 bg-red-500/5 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h3 className="text-lg font-bold text-red-500 mb-1 flex items-center gap-2">
                        Delete Workspace
                    </h3>
                    <p className="text-[11px] font-medium text-slate-400 max-w-[400px]">Once you delete a workspace, there is no going back. Please be certain.</p>
                </div>
                <button onClick={() => setShowDeleteModal(true)} className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white transition-colors rounded-xl text-sm font-bold whitespace-nowrap shadow-lg shadow-red-500/20 w-max">
                    Delete Workspace
                </button>
            </div>

            {/* Modals */}
            {showPwdModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-background-light dark:bg-neutral-dark border border-primary/20 rounded-2xl p-8 w-full max-w-sm shadow-2xl relative">
                        <button onClick={() => setShowPwdModal(false)} className="absolute top-4 right-4 text-slate-500 hover:text-white">
                            <span className="material-symbols-outlined">close</span>
                        </button>

                        <h2 className="text-xl font-bold text-white mb-2">Change Password</h2>
                        {pwdError && <p className="text-xs bg-red-500/20 text-red-400 p-2 rounded mb-4 font-bold border border-red-500/30">{pwdError}</p>}

                        <form onSubmit={handleChangePassword} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-1">Current Password</label>
                                <input type="password" required value={pwdForm.currentPassword} onChange={e => setPwdForm({ ...pwdForm, currentPassword: e.target.value })} className="w-full bg-black/40 border border-primary/10 rounded-lg px-4 py-2 text-white focus:border-primary/50 outline-none transition-colors text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-1">New Password</label>
                                <input type="password" required value={pwdForm.newPassword} onChange={e => setPwdForm({ ...pwdForm, newPassword: e.target.value })} className="w-full bg-black/40 border border-primary/10 rounded-lg px-4 py-2 text-white focus:border-primary/50 outline-none transition-colors text-sm" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-1">Confirm New Password</label>
                                <input type="password" required value={pwdForm.confirmPassword} onChange={e => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })} className="w-full bg-black/40 border border-primary/10 rounded-lg px-4 py-2 text-white focus:border-primary/50 outline-none transition-colors text-sm" />
                            </div>

                            <button type="submit" className="w-full py-3 mt-4 bg-[#bc06f9] hover:bg-[#c932f9] text-white font-bold text-sm rounded-xl shadow-lg transition-all">
                                Save Password
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {showDeleteModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
                    <div className="bg-neutral-dark border border-red-500/30 rounded-2xl p-8 w-full max-w-md shadow-2xl relative flex flex-col gap-4">
                        <div className="size-16 rounded-full bg-red-500/20 flex items-center justify-center text-red-500 mx-auto mb-2 border-2 border-red-500/40">
                            <span className="material-symbols-outlined text-3xl">warning</span>
                        </div>

                        <h2 className="text-2xl font-black text-center text-white tracking-tight">Delete Workspace?</h2>
                        <p className="text-sm text-slate-400 text-center font-medium">This action cannot be undone. All projects, tasks, and data will be permanently destroyed. To confirm, type <span className="text-white font-black bg-white/10 px-1 rounded">TaskFlow</span> below.</p>

                        <input type="text" value={deleteConfirmText} onChange={e => setDeleteConfirmText(e.target.value)} className="w-full mt-4 bg-black border border-red-500/20 rounded-xl px-4 py-3 text-white focus:border-red-500/50 text-center outline-none transition-colors text-sm font-bold tracking-widest" placeholder="TaskFlow" />

                        <div className="flex gap-3 mt-4">
                            <button onClick={() => setShowDeleteModal(false)} className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-white font-bold text-sm rounded-xl transition-all border border-white/5">Cancel</button>
                            <button onClick={handleDeleteWorkspace} disabled={deleteConfirmText !== 'TaskFlow'} className={`flex-1 py-3 text-white font-bold text-sm rounded-xl transition-all shadow-lg ${deleteConfirmText === 'TaskFlow' ? 'bg-red-600 hover:bg-red-500 shadow-red-500/30' : 'bg-red-900/50 text-white/50 cursor-not-allowed'}`}>Delete Forever</button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Settings;
