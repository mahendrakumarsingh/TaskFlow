import React, { useState, useEffect } from 'react';

const Team = ({ user }) => {
    const [team, setTeam] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    // Filtering states
    const [filterRole, setFilterRole] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');
    const [filterWorkload, setFilterWorkload] = useState('All');
    const [showFilters, setShowFilters] = useState(false);

    // Invite Modal
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [inviteForm, setInviteForm] = useState({ name: '', email: '', role: 'Member' });

    useEffect(() => {
        fetchTeamData();
    }, []);

    const fetchTeamData = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const [teamRes, analyticsRes] = await Promise.all([
                fetch('/api/team', { headers }),
                fetch('/api/team/analytics', { headers })
            ]);

            if (teamRes.ok) setTeam(await teamRes.json());
            if (analyticsRes.ok) setAnalytics(await analyticsRes.json());
        } catch (error) {
            console.error('Error fetching team data', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleInvite = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/team/invite', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(inviteForm)
            });

            if (res.ok) {
                setShowInviteModal(false);
                setInviteForm({ name: '', email: '', role: 'Member' });
                fetchTeamData(); // Refresh list potentially
            }
        } catch (error) {
            console.error('Failed to invite member', error);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'active': return 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]';
            case 'in_meeting': return 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]';
            default: return 'bg-slate-500';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'active': return 'Active Now';
            case 'in_meeting': return 'In Meeting';
            default: return 'Offline';
        }
    };

    const getRoleColor = (role) => {
        if (role.includes('Lead') || role.includes('Manager')) return 'text-primary';
        if (role.includes('Developer') || role.includes('Engineer')) return 'text-blue-500';
        if (role.includes('Designer') || role.includes('UX')) return 'text-accent-pink';
        return 'text-slate-400';
    };

    // Filter application
    const filteredTeam = team.filter(member => {
        if (filterRole !== 'All' && !member.role.toLowerCase().includes(filterRole.toLowerCase())) return false;
        if (filterStatus !== 'All' && member.status !== filterStatus) return false;
        if (filterWorkload !== 'All' && member.workload !== filterWorkload) return false;
        return true;
    });

    if (isLoading || !analytics) {
        return (
            <div className="flex items-center justify-center p-8 h-full text-slate-500">
                <span className="material-symbols-outlined animate-spin text-4xl text-primary/30">autorenew</span>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-[1400px] mx-auto w-full flex flex-col gap-8">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Team Members</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm font-medium">Manage your collaborative workspace and roles.</p>
                </div>
                <div className="flex items-center gap-3 relative">
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="px-4 py-2 bg-background-light dark:bg-neutral-dark/40 border border-primary/20 hover:border-primary/50 text-slate-300 transition-colors rounded-xl text-sm font-bold flex items-center gap-2"
                    >
                        <span className="material-symbols-outlined text-[16px]">filter_list</span> Filter
                    </button>
                    <button
                        onClick={() => setShowInviteModal(true)}
                        className="px-5 py-2 bg-gradient-to-r from-[#bc06f9] to-[#f906e5] hover:opacity-90 text-white transition-opacity rounded-xl text-sm font-bold shadow-lg shadow-[#bc06f9]/30 flex items-center gap-2"
                    >
                        <span className="material-symbols-outlined text-[16px]">person_add</span> Invite New Member
                    </button>

                    {/* Filter Dropdown */}
                    {showFilters && (
                        <div className="absolute top-12 left-0 right-0 md:left-auto md:w-64 bg-neutral-dark border border-primary/20 rounded-xl p-4 shadow-2xl z-20 flex flex-col gap-4">
                            <div>
                                <label className="block text-[10px] font-black tracking-widest text-[#bc06f9] uppercase mb-2">Role</label>
                                <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className="w-full bg-black/40 border border-primary/10 rounded-lg px-3 py-1.5 text-white focus:border-primary/50 outline-none text-xs font-bold">
                                    <option value="All">All Roles</option>
                                    <option value="Lead">Leads / Managers</option>
                                    <option value="Designer">Designers</option>
                                    <option value="Developer">Developers</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black tracking-widest text-[#bc06f9] uppercase mb-2">Status</label>
                                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="w-full bg-black/40 border border-primary/10 rounded-lg px-3 py-1.5 text-white focus:border-primary/50 outline-none text-xs font-bold">
                                    <option value="All">All Statuses</option>
                                    <option value="active">Active Now</option>
                                    <option value="in_meeting">In Meeting</option>
                                    <option value="offline">Offline</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black tracking-widest text-[#bc06f9] uppercase mb-2">Workload</label>
                                <select value={filterWorkload} onChange={(e) => setFilterWorkload(e.target.value)} className="w-full bg-black/40 border border-primary/10 rounded-lg px-3 py-1.5 text-white focus:border-primary/50 outline-none text-xs font-bold">
                                    <option value="All">All Workloads</option>
                                    <option value="High">High</option>
                                    <option value="Medium">Medium</option>
                                    <option value="Low">Low</option>
                                </select>
                            </div>
                            <button onClick={() => setShowFilters(false)} className="w-full py-1.5 mt-2 bg-primary/20 text-primary rounded-lg text-xs font-bold hover:bg-primary/30 transition-colors">Apply Filters</button>
                        </div>
                    )}
                </div>
            </div>

            {/* Member Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredTeam.length === 0 ? (
                    <p className="text-slate-500 text-sm col-span-full">No team members match the active filters.</p>
                ) : filteredTeam.map((member) => (
                    <div key={member._id} className="bg-background-light dark:bg-[#180828] border border-primary/10 hover:border-[#bc06f9]/40 rounded-2xl p-6 flex flex-col items-center text-center transition-all group overflow-hidden relative">
                        {/* Abstract decorative shape */}
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#bc06f9]/5 rounded-full blur-2xl group-hover:bg-[#bc06f9]/10 transition-all pointer-events-none"></div>

                        <div className="relative mb-4">
                            <div className="size-20 rounded-full bg-gradient-to-tr from-orange-200 to-orange-100 dark:from-[#3a2015] dark:to-[#573523] border-4 border-[#180828] flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(188,6,249,0.1)] overflow-hidden">
                                {/* Placeholder Avatar Avatar generation */}
                                <div className="w-full h-full flex flex-col items-center justify-end opacity-80">
                                    <div className="size-8 rounded-full bg-black/80 mb-1"></div>
                                    <div className="w-16 h-10 rounded-t-full bg-black/80"></div>
                                </div>
                            </div>
                            <div className={`absolute bottom-0 right-1 size-4 rounded-full border-2 border-[#180828] ${getStatusColor(member.status)}`}></div>
                        </div>

                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-0.5">{member.name}</h3>
                        <p className={`text-xs font-bold mb-3 ${getRoleColor(member.role)}`}>{member.role}</p>

                        <div className="px-3 py-1 rounded-full bg-black/20 border border-slate-700/50 flex items-center gap-1.5 mb-6">
                            <div className={`size-1.5 rounded-full ${getStatusColor(member.status).split(' ')[0]}`}></div>
                            <span className="text-[10px] font-bold text-slate-400">{getStatusText(member.status)}</span>
                        </div>

                        <div className="w-full flex-1 flex flex-col justify-end">
                            <p className="text-[10px] font-black tracking-widest text-slate-500 uppercase mb-2">Workload</p>
                            <p className="text-xs text-slate-300 italic mb-4 w-full truncate px-2 line-clamp-2 white-space-normal">"{member.currentTask}"</p>

                            <div className="flex justify-center gap-2 mt-auto">
                                <div className="size-6 bg-[#bc06f9] rounded-full flex items-center justify-center text-xs font-bold text-white shadow-lg shadow-[#bc06f9]/40">{member.assignedTasks}</div>
                                <div className="size-6 bg-slate-800 rounded-full flex items-center justify-center text-slate-400">
                                    <span className="material-symbols-outlined text-[12px]">tune</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Weekly Team Activity */}
            <div className="bg-background-light dark:bg-[#180828] border border-primary/10 rounded-2xl p-6 relative overflow-hidden mt-4">
                <div className="absolute right-0 top-0 bottom-0 w-64 opacity-5 pointer-events-none flex items-center justify-end pr-8">
                    <span className="material-symbols-outlined text-[150px]">bar_chart</span>
                </div>

                <div className="flex items-center gap-3 mb-8 relative z-10">
                    <span className="material-symbols-outlined text-[#bc06f9] font-bold">trending_up</span>
                    <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Weekly Team Activity</h2>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 relative z-10">
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Total Tasks</p>
                        <div className="text-3xl font-black text-white">{analytics.totalTasks}</div>
                        <p className="text-[10px] font-bold text-green-500 mt-1">+12% from last week</p>
                    </div>

                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Completion Rate</p>
                        <div className="text-3xl font-black text-white">{analytics.completionRate}%</div>
                        <p className="text-[10px] font-bold text-[#bc06f9] mt-1">Top in Organization</p>
                    </div>

                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Avg. Response</p>
                        <div className="text-3xl font-black text-white">{analytics.avgResponseTime}</div>
                        <p className="text-[10px] font-bold text-slate-400 mt-1">SLA Target: &lt; 4h</p>
                    </div>

                    <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Active Projects</p>
                        <div className="flex items-end gap-2 text-white">
                            <span className="text-3xl font-black">{analytics.activeProjects}</span>
                        </div>
                        <p className="text-[10px] font-bold text-slate-400 mt-1">3 nearing deadline</p>
                    </div>
                </div>
            </div>

            {/* Invite Member Modal */}
            {showInviteModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-background-light dark:bg-neutral-dark border border-primary/20 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
                        <button onClick={() => setShowInviteModal(false)} className="absolute top-4 right-4 text-slate-500 hover:text-white">
                            <span className="material-symbols-outlined">close</span>
                        </button>

                        <h2 className="text-xl font-bold text-white mb-2">Invite New Member</h2>
                        <p className="text-xs text-slate-400 mb-6">Send an invitation to collaborate on your projects.</p>

                        <form onSubmit={handleInvite} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-1">Full Name</label>
                                <input type="text" required value={inviteForm.name} onChange={e => setInviteForm({ ...inviteForm, name: e.target.value })} className="w-full bg-black/40 border border-primary/10 rounded-lg px-4 py-2 text-white focus:border-primary/50 outline-none transition-colors text-sm" placeholder="e.g. Alex Rivera" />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-1">Email Address</label>
                                <input type="email" required value={inviteForm.email} onChange={e => setInviteForm({ ...inviteForm, email: e.target.value })} className="w-full bg-black/40 border border-primary/10 rounded-lg px-4 py-2 text-white focus:border-primary/50 outline-none transition-colors text-sm" placeholder="alex@company.com" />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-1">Assign Role</label>
                                <select value={inviteForm.role} onChange={e => setInviteForm({ ...inviteForm, role: e.target.value })} className="w-full bg-black/40 border border-primary/10 rounded-lg px-4 py-2 text-white focus:border-primary/50 outline-none transition-colors text-sm">
                                    <option value="Product Lead">Product Lead</option>
                                    <option value="Frontend Developer">Frontend Developer</option>
                                    <option value="Backend Engineer">Backend Engineer</option>
                                    <option value="UX Designer">UX Designer</option>
                                    <option value="Member">General Member</option>
                                </select>
                            </div>

                            <button type="submit" className="w-full py-3 mt-4 bg-primary hover:bg-primary/90 text-white font-bold text-sm rounded-xl shadow-lg shadow-primary/30 transition-all flex items-center justify-center gap-2">
                                <span className="material-symbols-outlined text-sm">send</span> Send Invitation
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Team;
