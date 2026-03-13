import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const MainDashboard = ({ user }) => {
    const navigate = useNavigate();
    const [overview, setOverview] = useState(null);
    const [todayTasks, setTodayTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const [overviewRes, tasksRes] = await Promise.all([
                fetch('/api/dashboard/overview', { headers }),
                fetch('/api/tasks?due=today', { headers })
            ]);

            if (overviewRes.ok) setOverview(await overviewRes.json());
            if (tasksRes.ok) setTodayTasks(await tasksRes.json());
        } catch (error) {
            console.error('Error fetching dashboard data', error);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleTaskStatus = async (taskId, currentStatus) => {
        const newStatus = currentStatus === 'Completed' ? 'To Do' : 'Completed';
        // Optimistic update
        setTodayTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: newStatus } : t));

        try {
            const token = localStorage.getItem('token');
            await fetch(`/api/tasks/${taskId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });
        } catch (error) {
            console.error('Failed to update task', error);
        }
    };

    if (isLoading || !overview) {
        return (
            <div className="flex items-center justify-center p-8 h-full text-slate-500">
                <span className="material-symbols-outlined animate-spin text-4xl text-primary/30">autorenew</span>
            </div>
        );
    }

    // Define some gradient styles for the top stat cards matching the screenshot
    const statCards = [
        {
            title: 'Total Projects',
            value: overview.totalProjects,
            trend: '+2',
            trendColor: 'text-emerald-500',
            icon: 'layers',
            bgVariant: 'bg-[#180828]'
        },
        {
            title: 'Tasks Done',
            value: overview.tasksDone,
            trend: '+15%',
            trendColor: 'text-emerald-500',
            icon: 'check_circle',
            bgVariant: 'bg-[#180828]'
        },
        {
            title: 'Team Efficiency',
            value: `${overview.teamEfficiency}%`,
            trend: 'Top 5%',
            trendColor: 'text-primary',
            icon: 'bolt',
            bgVariant: 'bg-[#180828]'
        }
    ];

    return (
        <div className="p-8 max-w-[1600px] mx-auto w-full flex flex-col gap-8">

            {/* Welcome Header */}
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Welcome back, {user?.name || 'User'}!</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm font-medium">You have {todayTasks.filter(t => t.status !== 'Completed').length} tasks to complete today.</p>
                </div>
                <div className="flex items-center gap-4">
                    <button className="size-10 rounded-full bg-background-light dark:bg-neutral-dark/40 border border-primary/10 flex items-center justify-center text-slate-500 hover:text-primary transition-colors hover:border-primary/30">
                        <span className="material-symbols-outlined">notifications</span>
                    </button>
                    <div className="flex items-center gap-2 px-4 py-2 bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-xl text-sm font-bold text-slate-900 dark:text-white">
                        <span className="material-symbols-outlined text-primary text-[1rem]">calendar_today</span>
                        {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                </div>
            </div>

            {/* Top Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {statCards.map((card, idx) => (
                    <div key={idx} className={`${card.bgVariant} border border-primary/10 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[140px] group hover:border-primary/30 transition-colors`}>
                        <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity">
                            <span className="material-symbols-outlined text-[100px]">{card.icon}</span>
                        </div>
                        <div className="flex justify-between items-start relative z-10 w-full mb-6">
                            <div className="size-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
                                <span className="material-symbols-outlined">{card.icon}</span>
                            </div>
                            <span className={`text-xs font-bold flex items-center gap-1 ${card.trendColor}`}>
                                {card.trend.includes('%') ? <span className="material-symbols-outlined text-[10px]">trending_up</span> : <span className="material-symbols-outlined text-[10px]">arrow_upward</span>}
                                {card.trend}
                            </span>
                        </div>
                        <div className="relative z-10">
                            <p className="text-sm font-bold text-slate-400 mb-1">{card.title}</p>
                            <div className="text-4xl font-black text-white tracking-tight">{card.value}</div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">

                {/* Middle Column Wrapper (Projects + Chart) */}
                <div className="xl:col-span-2 flex flex-col gap-8">

                    {/* Projects at a Glance */}
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Projects at a Glance</h3>
                            <button onClick={() => navigate('/projects')} className="text-xs font-bold text-primary hover:text-primary/80 transition-colors">View All</button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {overview.recentProjects.length === 0 ? (
                                <p className="text-slate-500 text-sm">No active projects to display.</p>
                            ) : overview.recentProjects.map(project => (
                                <div
                                    key={project._id}
                                    onClick={() => navigate(`/projects/${project._id}`)}
                                    className="bg-background-light dark:bg-neutral-dark/40 border border-primary/5 hover:border-primary/30 rounded-2xl p-5 cursor-pointer transition-colors"
                                >
                                    <div className="flex items-center gap-4 mb-5">
                                        <div className="size-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent-pink/20 flex items-center justify-center text-primary shadow-inner">
                                            <span className="material-symbols-outlined">smartphone</span>
                                        </div>
                                        <div>
                                            <h4 className="text-base font-bold text-slate-900 dark:text-white leading-tight">{project.title}</h4>
                                            <p className="text-[10px] text-slate-500 font-medium">Updated 2h ago</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between text-[10px] font-bold mb-2">
                                        <span className="text-slate-400 uppercase tracking-widest">Progress</span>
                                        <span className="text-primary">{project.progress}%</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-primary rounded-full" style={{ width: `${project.progress}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Weekly Productivity */}
                    <div className="bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-2xl p-6 flex flex-col">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Weekly Productivity</h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Based on completed tasks</p>
                            </div>
                            <div className="flex items-center gap-2 px-3 py-1 bg-[#180828] border border-primary/20 rounded-full text-xs font-bold text-slate-300">
                                <div className="size-2 rounded-full bg-primary"></div>
                                Tasks
                            </div>
                        </div>

                        <div className="flex-1 w-full min-h-[200px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={overview.weeklyProductivity} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold' }} dy={10} />
                                    <Tooltip
                                        cursor={{ fill: 'rgba(188, 6, 249, 0.05)' }}
                                        contentStyle={{ backgroundColor: '#1e0f23', border: '1px solid rgba(188, 6, 249, 0.2)', borderRadius: '8px', color: '#fff' }}
                                        itemStyle={{ color: '#bc06f9' }}
                                    />
                                    <Bar dataKey="tasks" radius={[4, 4, 4, 4]}>
                                        {overview.weeklyProductivity.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.tasks > 5 ? '#f906e5' : '#bc06f9'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Right Rail (My Day + Recent Activity) */}
                <div className="flex flex-col gap-8">

                    {/* My Day */}
                    <div className="bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-2xl p-6 flex flex-col">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">My Day</h3>
                            <span className="px-2 py-0.5 bg-primary/20 text-primary border border-primary/30 rounded text-[10px] font-bold uppercase">
                                {todayTasks.filter(t => t.status !== 'Completed').length} Remaining
                            </span>
                        </div>

                        <div className="space-y-4 mb-6">
                            {todayTasks.length === 0 ? (
                                <p className="text-sm text-slate-500 text-center py-4">No tasks due today!</p>
                            ) : todayTasks.map(task => (
                                <div key={task._id} className="flex items-start gap-3 group">
                                    <button
                                        onClick={() => toggleTaskStatus(task._id, task.status)}
                                        className={`mt-0.5 size-5 flex-shrink-0 rounded border flex items-center justify-center transition-colors ${task.status === 'Completed' ? 'bg-primary border-primary text-white' : 'border-slate-600 hover:border-primary text-transparent'
                                            }`}>
                                        <span className="material-symbols-outlined text-[12px] font-bold">check</span>
                                    </button>
                                    <span className={`text-sm font-semibold transition-colors ${task.status === 'Completed' ? 'text-slate-500 line-through' : 'text-slate-300 group-hover:text-primary'}`}>
                                        {task.title}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <button className="mt-auto flex items-center justify-center gap-2 w-full py-3 bg-[#180828] hover:bg-primary/10 border border-primary/10 hover:border-primary/30 text-slate-300 hover:text-primary transition-all rounded-xl text-sm font-bold">
                            <span className="material-symbols-outlined text-sm">add_circle</span> Add Quick Task
                        </button>
                    </div>

                    {/* Recent Activity */}
                    <div className="flex-1 bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-2xl p-6 flex flex-col">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Recent Activity</h3>
                        <div className="space-y-6 relative before:absolute before:inset-0 before:ml-[19px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-px before:bg-gradient-to-b before:from-transparent before:via-slate-800 before:to-transparent">
                            {overview.recentActivity.map((activity, idx) => {
                                let iconColor = 'text-primary bg-primary/20';
                                if (activity.icon === 'task_alt') iconColor = 'text-green-500 bg-green-500/20';
                                if (activity.icon === 'group_add') iconColor = 'text-amber-500 bg-amber-500/20';

                                return (
                                    <div key={activity.id} className="relative flex items-start justify-between gap-4">
                                        <div className={`size-10 rounded-full flex items-center justify-center flex-shrink-0 relative z-10 ${iconColor}`}>
                                            <span className="material-symbols-outlined text-sm">{activity.icon}</span>
                                        </div>
                                        <div className="flex-1 pt-1">
                                            <p className="text-sm text-slate-300 font-semibold" dangerouslySetInnerHTML={{ __html: activity.text.replace(/'(.*?)'/g, "<span class='text-primary font-bold'>$1</span>") }}></p>
                                            <p className="text-[10px] text-slate-500 font-bold tracking-wider uppercase mt-1">{activity.time}</p>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>

                </div>

            </div>
        </div>
    );
};

export default MainDashboard;
