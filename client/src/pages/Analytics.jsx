import React, { useState, useEffect } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';

const Analytics = () => {
    const [overview, setOverview] = useState({ totalCompleted: 0, growthRate: 0, activeProjects: 0, teamEfficiency: 0 });
    const [trend, setTrend] = useState([]);
    const [topPerformers, setTopPerformers] = useState([]);
    const [projectsHealth, setProjectsHealth] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Resource allocation (Mocked for Donut Chart)
    const resourceData = [
        { name: 'Design', value: 45, color: '#bc06f9' },
        { name: 'Development', value: 30, color: '#3b82f6' },
        { name: 'Research', value: 25, color: '#f59e0b' }
    ];

    useEffect(() => {
        fetchAnalyticsData();
    }, []);

    const fetchAnalyticsData = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const [overviewRes, trendRes, performersRes, projectsRes] = await Promise.all([
                fetch('/api/analytics/overview', { headers }),
                fetch('/api/analytics/trend?range=30days', { headers }),
                fetch('/api/analytics/top-performers', { headers }),
                fetch('/api/projects', { headers })
            ]);

            if (overviewRes.ok) setOverview(await overviewRes.json());
            if (trendRes.ok) setTrend(await trendRes.json());
            if (performersRes.ok) setTopPerformers(await performersRes.json());

            if (projectsRes.ok) {
                const projects = await projectsRes.json();
                // Generate mock health data for actual projects
                const healthData = projects.map((p, idx) => {
                    const statuses = ['Stable', 'In Review', 'Critical'];
                    const randomStatus = statuses[idx % statuses.length];
                    return {
                        _id: p._id,
                        title: p.title,
                        status: randomStatus,
                        burnRate: Math.floor(Math.random() * 40) + 70, // 70-110%
                        progress: Math.floor(Math.random() * 80) + 20
                    };
                }).slice(0, 3);
                setProjectsHealth(healthData);
            }
        } catch (error) {
            console.error('Error fetching analytics data', error);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Stable': return 'bg-green-500/10 text-green-500 border-green-500/20';
            case 'In Review': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
            case 'Critical': return 'bg-red-500/10 text-red-500 border-red-500/20';
            default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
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
        <div className="p-8 max-w-[1600px] mx-auto w-full flex flex-col gap-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Analytics Overview</h1>
                <div className="flex bg-neutral-light dark:bg-neutral-dark/40 rounded-xl p-1 relative border border-primary/10 pl-2">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">search</span>
                    <input type="text" placeholder="Search insights..." className="bg-transparent border-none focus:ring-0 text-sm pl-8 pr-4 py-1.5 dark:text-white placeholder:text-slate-500 w-48" />
                </div>
            </div>

            {/* Top Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-2xl p-6 flex flex-col justify-center">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-sm font-bold text-slate-400">Total Tasks Completed</span>
                        <span className="px-2 py-0.5 bg-green-500/10 text-green-500 border border-green-500/20 rounded text-[10px] font-bold">+{overview.growthRate}%</span>
                    </div>
                    <span className="text-4xl font-black text-slate-900 dark:text-white mb-2">{overview.totalCompleted.toLocaleString()}</span>
                    <div className="h-1 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mt-auto">
                        <div className="h-full bg-primary rounded-full w-[65%]"></div>
                    </div>
                </div>

                <div className="bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-2xl p-6 flex flex-col justify-center">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-sm font-bold text-slate-400">Active Projects</span>
                        <span className="px-2 py-0.5 bg-green-500/10 text-green-500 border border-green-500/20 rounded text-[10px] font-bold">+3</span>
                    </div>
                    <span className="text-4xl font-black text-slate-900 dark:text-white mb-4">{overview.activeProjects}</span>
                    <div className="flex -space-x-2 mt-auto">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="size-6 rounded-full bg-primary/20 border border-background-light dark:border-background-dark flex items-center justify-center text-[10px] font-bold text-primary">
                                U
                            </div>
                        ))}
                        <div className="size-6 rounded-full bg-primary border border-background-light dark:border-background-dark flex items-center justify-center text-[8px] font-bold text-white">
                            +12
                        </div>
                    </div>
                </div>

                <div className="bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-2xl p-6 flex flex-col justify-center">
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-sm font-bold text-slate-400">Team Efficiency</span>
                        <span className="px-2 py-0.5 bg-red-500/10 text-red-500 border border-red-500/20 rounded text-[10px] font-bold">-2.1%</span>
                    </div>
                    <span className="text-4xl font-black text-slate-900 dark:text-white mb-2">{overview.teamEfficiency}%</span>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-auto">
                        <span className="material-symbols-outlined text-sm">trending_up</span> Above industry average
                    </p>
                </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Trend Line Chart */}
                <div className="lg:col-span-2 bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-2xl p-6 flex flex-col">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Project Completion Trend</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-8">Growth performance over the last 30 days</p>
                        </div>
                        <button className="px-3 py-1 bg-primary/10 text-primary border border-primary/20 rounded-lg text-xs font-bold transition-colors hover:bg-primary/20">
                            Last 30 Days
                        </button>
                    </div>
                    <div className="flex-1 w-full h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={trend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold' }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={false} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e0f23', border: '1px solid rgba(188, 6, 249, 0.2)', borderRadius: '8px', color: '#fff' }}
                                    itemStyle={{ color: '#bc06f9' }}
                                />
                                <Line type="monotone" dataKey="completed" stroke="#bc06f9" strokeWidth={3} dot={false} activeDot={{ r: 6, fill: '#bc06f9', stroke: '#1e0f23', strokeWidth: 3 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Donut Chart */}
                <div className="bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-2xl p-6 flex flex-col">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Resource Allocation</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-6">Workload distribution by category</p>

                    <div className="flex-1 flex flex-col items-center justify-center relative">
                        <div className="absolute inset-0 flex items-center justify-center flex-col mt-[-20px]">
                            <span className="text-2xl font-black text-slate-900 dark:text-white">100%</span>
                            <span className="text-[8px] font-bold text-slate-500 tracking-widest uppercase">Utilized</span>
                        </div>
                        <div className="h-[180px] w-[180px] mb-6">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={resourceData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={65}
                                        outerRadius={85}
                                        paddingAngle={2}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {resourceData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: '#1e0f23', border: 'none', borderRadius: '8px', color: '#fff' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="w-full space-y-3">
                            {resourceData.map(item => (
                                <div key={item.name} className="flex justify-between items-center text-xs font-bold">
                                    <div className="flex items-center gap-2">
                                        <div className="size-2.5 rounded-full" style={{ backgroundColor: item.color }}></div>
                                        <span className="text-slate-300">{item.name}</span>
                                    </div>
                                    <span className="text-white">{item.value}%</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Top Performers */}
                <div className="bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Top Performers</h3>
                    <div className="space-y-6">
                        {topPerformers.length === 0 ? (
                            <p className="text-sm text-slate-500 text-center py-4">No data available</p>
                        ) : topPerformers.map((performer, idx) => (
                            <div key={performer.id} className="flex justify-between items-center">
                                <div className="flex gap-4 items-center">
                                    <div className="relative">
                                        <div className="size-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-sm">
                                            {performer.name.charAt(0).toUpperCase()}
                                        </div>
                                        {idx === 0 && (
                                            <div className="absolute -bottom-1 -right-1 size-4 bg-primary text-white rounded-full flex items-center justify-center border border-neutral-dark">
                                                <span className="material-symbols-outlined text-[10px]">workspace_premium</span>
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-slate-900 dark:text-white">{performer.name}</p>
                                        <p className="text-xs text-slate-500">{performer.role}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-black text-slate-900 dark:text-white">{performer.completedTasks} Tasks</p>
                                    <p className="text-[10px] font-bold text-green-500">{performer.successRate}% SUCCESS</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Active Projects Health */}
                <div className="bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-2xl p-6">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Active Projects Health</h3>
                    <div className="w-full">
                        <div className="grid grid-cols-12 text-[10px] uppercase tracking-widest font-black text-slate-500 border-b border-primary/10 pb-3 mb-3">
                            <div className="col-span-5">Project</div>
                            <div className="col-span-3 text-center">Status</div>
                            <div className="col-span-2 text-center">Burn Rate</div>
                            <div className="col-span-2 text-right">Progress</div>
                        </div>
                        <div className="space-y-4">
                            {projectsHealth.length === 0 ? (
                                <p className="text-sm text-slate-500 text-center py-4">No active projects</p>
                            ) : projectsHealth.map((ph, idx) => (
                                <div key={ph._id || idx} className="grid grid-cols-12 items-center text-sm font-bold text-slate-900 dark:text-white py-2">
                                    <div className="col-span-5 truncate pr-2">{ph.title}</div>
                                    <div className="col-span-3 flex justify-center">
                                        <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider border ${getStatusStyle(ph.status)}`}>
                                            {ph.status}
                                        </span>
                                    </div>
                                    <div className="col-span-2 text-center text-slate-200">{ph.burnRate}%</div>
                                    <div className="col-span-2 flex items-center justify-end">
                                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden max-w-[40px]">
                                            <div className="h-full bg-primary rounded-full" style={{ width: `${ph.progress}%` }}></div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Analytics;
