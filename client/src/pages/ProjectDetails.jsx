import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const ProjectDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Mock milestones
    const milestones = [
        { id: 1, title: 'Project Kickoff', date: 'Oct 1, 2023', description: 'Stakeholder meeting and initial brief alignment.', status: 'completed' },
        { id: 2, title: 'UI/UX Audit', date: 'Oct 12, 2023', description: 'Complete analysis of existing application pain points.', status: 'completed' },
        { id: 3, title: 'High-Fi Prototyping', date: 'Nov 15, 2023', description: 'Converting wireframes into interactive Figma prototypes.', status: 'current' },
        { id: 4, title: 'Final Beta Release', date: 'Dec 10, 2023', description: 'Internal testing and QA bug fixing before launch.', status: 'upcoming' },
    ];

    useEffect(() => {
        fetchProjectData();
    }, [id]);

    const fetchProjectData = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const [projRes, tasksRes] = await Promise.all([
                fetch(`/api/projects/${id}`, { headers }),
                fetch(`/api/tasks/${id}`, { headers })
            ]);

            if (projRes.ok) setProject(await projRes.json());
            if (tasksRes.ok) setTasks(await tasksRes.json());
        } catch (error) {
            console.error('Error fetching project data', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-8 h-full text-slate-500">
                <span className="material-symbols-outlined animate-spin text-4xl text-primary/30">autorenew</span>
            </div>
        );
    }

    if (!project) return <div className="p-8">Project not found</div>;

    // Stats calculations
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'Completed').length;
    const completionPercent = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    const today = new Date();
    const overdueTasks = tasks.filter(t => new Date(t.dueDate) < today && t.status !== 'Completed').length;

    const activeMilestones = milestones.filter(m => m.status === 'completed').length;
    const totalMilestones = milestones.length;

    const priorityTasks = tasks
        .filter(t => t.status !== 'Completed')
        .sort((a, b) => {
            const pMap = { high: 3, medium: 2, low: 1 };
            return (pMap[b.priority] || 0) - (pMap[a.priority] || 0);
        })
        .slice(0, 4);

    const statusColors = {
        'To Do': 'bg-slate-500/10 text-slate-500 border-slate-500/20',
        'In Progress': 'bg-amber-500/10 text-amber-500 border-amber-500/20',
        'Completed': 'bg-green-500/10 text-green-500 border-green-500/20',
    };

    return (
        <div className="p-8 max-w-7xl mx-auto w-full flex flex-col gap-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-primary/10 pb-6">
                <div>
                    <button onClick={() => navigate('/projects')} className="mb-4 text-slate-500 hover:text-primary transition-colors flex items-center gap-1 text-xs font-bold uppercase tracking-wider">
                        <span className="material-symbols-outlined text-sm">arrow_back</span> Back to Projects
                    </button>
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{project.title}</h1>
                        <span className="px-3 py-1 bg-primary/20 text-primary border border-primary/30 rounded-full text-[10px] font-bold uppercase tracking-widest">
                            {completionPercent === 100 ? 'Completed' : 'In Progress'}
                        </span>
                    </div>
                    <p className="flex items-center gap-2 text-slate-500 text-sm mt-2 font-medium">
                        <span className="material-symbols-outlined text-sm">calendar_today</span>
                        Created on {new Date(project.createdAt).toLocaleDateString()} • Deadline: Dec 20, 2023
                    </p>
                </div>

                <div className="flex items-center justify-end">
                    <div className="flex -space-x-3">
                        {project.members && project.members.map((member, i) => (
                            <div key={member._id} className="size-10 rounded-full bg-primary/20 border-2 border-background-light dark:border-background-dark flex items-center justify-center text-xs font-bold text-primary shadow-sm" style={{ zIndex: 10 - i }}>
                                {member.name.charAt(0).toUpperCase()}
                            </div>
                        ))}
                        <div className="size-10 rounded-full bg-neutral-dark border-2 border-background-dark flex items-center justify-center text-xs font-bold text-white shadow-sm" style={{ zIndex: 0 }}>
                            +3
                        </div>
                    </div>
                </div>
            </div>

            {/* Progress Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-2xl p-6 flex flex-col justify-center relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -mr-16 -mt-16 group-hover:bg-primary/20 transition-all"></div>
                    <div className="flex justify-between items-end mb-4 relative">
                        <span className="text-sm font-bold text-slate-400">Completion Progress</span>
                        <span className="text-3xl font-black text-primary">{completionPercent}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden relative">
                        <div className="h-full bg-gradient-to-r from-primary to-accent-pink rounded-full transition-all duration-1000" style={{ width: `${completionPercent}%` }}></div>
                    </div>
                    <p className="text-xs text-slate-500 mt-3 font-medium relative">On track to finish by end of month</p>
                </div>

                <div className="bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-2xl p-6 flex flex-col justify-center">
                    <span className="text-sm font-bold text-slate-400 mb-2">Active Tasks</span>
                    <div className="flex items-end gap-2 text-slate-900 dark:text-white mb-2">
                        <span className="text-3xl font-black leading-none">{completedTasks}</span>
                        <span className="text-xl font-bold text-slate-500">/ {totalTasks}</span>
                    </div>
                    <div className="flex gap-1 mt-auto">
                        <div className="h-1 bg-primary rounded-full flex-1"></div>
                        <div className="h-1 bg-primary/20 rounded-full w-1/3"></div>
                    </div>
                    <p className="text-xs text-slate-500 mt-3 font-medium">{overdueTasks} tasks overdue</p>
                </div>

                <div className="bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-2xl p-6 flex flex-col justify-center">
                    <span className="text-sm font-bold text-slate-400 mb-2">Milestones</span>
                    <div className="flex items-end gap-2 text-slate-900 dark:text-white mb-3">
                        <span className="text-3xl font-black leading-none">{activeMilestones}</span>
                        <span className="text-xl font-bold text-slate-500">/ {totalMilestones}</span>
                    </div>
                    <p className="text-xs font-bold text-green-500 flex items-center gap-1 mt-auto">
                        <span className="material-symbols-outlined text-sm">check_circle</span> Next: Final UI Testing
                    </p>
                </div>
            </div>

            {/* Two Column Layout for Tasks & Timeline */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Priority Tasks */}
                <div className="lg:col-span-2">
                    <div className="flex items-center justify-between mb-4 px-2">
                        <div className="flex items-center gap-2 text-xl font-black text-slate-900 dark:text-white tracking-tight">
                            <span className="material-symbols-outlined text-primary font-bold">priority_high</span>
                            Priority Tasks
                        </div>
                        <button className="text-xs font-bold text-primary hover:text-primary/80 transition-colors uppercase tracking-widest">View All</button>
                    </div>

                    <div className="bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-2xl p-4 flex flex-col gap-2">
                        <div className="grid grid-cols-12 gap-4 p-2 mb-2 text-[10px] font-black tracking-widest text-slate-400 uppercase border-b border-primary/5 pb-3">
                            <div className="col-span-6">Task Name</div>
                            <div className="col-span-3 text-center">Status</div>
                            <div className="col-span-3 text-right pr-2">Due Date</div>
                        </div>

                        {priorityTasks.length === 0 ? (
                            <p className="text-slate-500 text-sm p-4 text-center">No active priority tasks.</p>
                        ) : priorityTasks.map((task, idx) => (
                            <div key={task._id} className="grid grid-cols-12 gap-4 p-3 items-center hover:bg-white/5 rounded-xl transition-colors border border-transparent hover:border-primary/10 group cursor-pointer">
                                <div className="col-span-6 flex items-center gap-3">
                                    <div className={`size-2 rounded-full ${task.priority === 'high' ? 'bg-primary' : 'bg-slate-500'}`}></div>
                                    <span className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-primary transition-colors">{task.title}</span>
                                </div>
                                <div className="col-span-3 flex justify-center">
                                    <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider border ${statusColors[task.status] || statusColors['To Do']}`}>
                                        {task.status}
                                    </span>
                                </div>
                                <div className="col-span-3 text-right pr-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '-'}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Timeline & Custom Right Rail */}
                <div className="flex flex-col gap-6">
                    {/* Timeline */}
                    <div>
                        <div className="flex items-center gap-2 text-xl font-black text-slate-900 dark:text-white tracking-tight mb-4 px-2">
                            <span className="material-symbols-outlined text-primary font-bold">timeline</span>
                            Timeline
                        </div>

                        <div className="bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-2xl p-6 relative">
                            <div className="absolute left-9 top-8 bottom-8 w-px bg-primary/10"></div>

                            <div className="space-y-6">
                                {milestones.map((m, idx) => (
                                    <div key={m.id} className="relative flex gap-4 pr-2">
                                        <div className={`mt-1 flex-shrink-0 size-4 rounded-full border-4 z-10 ${m.status === 'completed' ? 'bg-primary border-primary/30' : m.status === 'current' ? 'bg-neutral-dark border-primary' : 'bg-neutral-dark border-slate-700'}`}></div>
                                        <div>
                                            <h4 className={`text-sm font-bold ${m.status === 'upcoming' ? 'text-slate-500' : 'text-slate-900 dark:text-white'}`}>{m.title}</h4>
                                            <p className={`text-[10px] font-bold tracking-widest uppercase mb-1 ${m.status === 'upcoming' ? 'text-slate-600' : 'text-slate-400'}`}>{m.date}</p>
                                            <p className={`text-xs ${m.status === 'upcoming' ? 'text-slate-600' : 'text-slate-500'}`}>{m.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Project Team */}
                    <div>
                        <div className="bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-2xl p-6">
                            <h3 className="text-sm font-bold text-primary mb-4">Project Team</h3>
                            <div className="space-y-4">
                                {project.members && project.members.map(member => (
                                    <div key={member._id} className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="size-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                                                {member.name.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="text-sm font-bold text-slate-900 dark:text-white">{member.name}</span>
                                        </div>
                                        <div className="size-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ProjectDetails;
