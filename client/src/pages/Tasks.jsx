import React, { useState, useEffect } from 'react';

const Tasks = ({ user }) => {
    const [tasks, setTasks] = useState([]);
    const [activeTab, setActiveTab] = useState('All Tasks');
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);

    const tasksPerPage = 10;
    const tabs = ['All Tasks', 'To Do', 'In Progress', 'Completed'];

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            setIsLoading(true);
            const token = localStorage.getItem('token');
            const res = await fetch('/api/tasks', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setTasks(data);
            }
        } catch (error) {
            console.error('Error fetching tasks', error);
        } finally {
            setIsLoading(false);
        }
    };

    const updateTaskStatus = async (taskId, status) => {
        // Optimistic update
        setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status } : t));

        try {
            const token = localStorage.getItem('token');
            await fetch(`/api/tasks/${taskId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            });
            // Optionally refetch
        } catch (error) {
            console.error('Failed to update task', error);
        }
    };

    const deleteTask = async (taskId) => {
        if (!window.confirm('Are you sure you want to delete this task?')) return;

        setTasks(prev => prev.filter(t => t._id !== taskId));

        try {
            const token = localStorage.getItem('token');
            await fetch(`/api/tasks/${taskId}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (error) {
            console.error('Failed to delete task', error);
        }
    };

    // Filtering
    const filteredTasks = tasks.filter(task => {
        if (activeTab === 'All Tasks') return true;
        return task.status === activeTab;
    });

    // Pagination
    const totalPages = Math.ceil(filteredTasks.length / tasksPerPage);
    const paginatedTasks = filteredTasks.slice(
        (currentPage - 1) * tasksPerPage,
        currentPage * tasksPerPage
    );

    // Stats
    const totalActive = tasks.filter(t => t.status !== "Completed").length;
    const completedCount = tasks.filter(t => t.status === "Completed").length;
    const today = new Date();
    const overdueCount = tasks.filter(t => new Date(t.dueDate) < today && t.status !== "Completed").length;

    const priorityColors = {
        high: 'text-red-500',
        medium: 'text-blue-500',
        low: 'text-slate-400',
    };

    const statusColors = {
        'To Do': 'bg-slate-500/10 text-slate-500 border border-slate-500/20',
        'In Progress': 'bg-amber-500/10 text-amber-500 border border-amber-500/20',
        'Completed': 'bg-green-500/10 text-green-500 border border-green-500/20',
    };

    return (
        <div className="p-8 max-w-7xl mx-auto w-full h-full flex flex-col">
            <div className="flex justify-between items-start mb-8">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">Task Management</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Manage and track your team's progress across all active sprints.</p>
                </div>
                <button className="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/30 transition-transform active:scale-95">
                    <span className="material-symbols-outlined text-xl">add_task</span>
                    New Task
                </button>
            </div>

            <div className="flex items-center justify-between mb-6">
                <div className="flex gap-8 border-b border-primary/10 w-full md:w-auto">
                    {tabs.map(tab => (
                        <button
                            key={tab}
                            onClick={() => { setActiveTab(tab); setCurrentPage(1); }}
                            className={`pb-4 px-2 font-bold text-sm transition-all border-b-2 ${activeTab === tab
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="hidden md:flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-neutral-light dark:bg-neutral-dark/50 text-slate-700 dark:text-slate-300 font-semibold text-sm hover:bg-primary/10 hover:text-primary transition-colors">
                        <span className="material-symbols-outlined text-lg">filter_list</span> Status
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-neutral-light dark:bg-neutral-dark/50 text-slate-700 dark:text-slate-300 font-semibold text-sm hover:bg-primary/10 hover:text-primary transition-colors">
                        <span className="material-symbols-outlined text-lg">priority_high</span> Priority
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-neutral-light dark:bg-neutral-dark/50 text-slate-700 dark:text-slate-300 font-semibold text-sm hover:bg-primary/10 hover:text-primary transition-colors">
                        <span className="material-symbols-outlined text-lg">calendar_month</span> Due Date
                    </button>
                </div>
            </div>

            <div className="flex-1 bg-white dark:bg-neutral-dark/30 border border-primary/10 rounded-2xl shadow-sm flex flex-col overflow-hidden mb-6">
                <div className="grid grid-cols-12 gap-4 p-4 border-b border-primary/10 text-xs font-black tracking-widest text-slate-400 uppercase bg-slate-50 dark:bg-neutral-dark/50">
                    <div className="col-span-5 md:col-span-5 pl-2">Task Name</div>
                    <div className="col-span-2 hidden md:block">Status</div>
                    <div className="col-span-2 hidden md:block">Priority</div>
                    <div className="col-span-2 hidden md:block">Due Date</div>
                    <div className="col-span-7 md:col-span-1 text-right pr-2">Actions</div>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {isLoading ? (
                        <div className="flex items-center justify-center h-full text-slate-500">
                            <span className="material-symbols-outlined animate-spin text-4xl text-primary/30">autorenew</span>
                        </div>
                    ) : paginatedTasks.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-slate-500 p-8 text-center">
                            <span className="material-symbols-outlined text-6xl mb-4 text-primary/20">task</span>
                            <p className="text-lg">No tasks found for this view.</p>
                        </div>
                    ) : (
                        paginatedTasks.map(task => (
                            <div key={task._id} className="grid grid-cols-12 gap-4 p-4 items-center border-b border-primary/5 hover:bg-primary/5 transition-colors group">
                                <div className="col-span-11 md:col-span-5 flex items-center gap-4 pl-2">
                                    <button
                                        onClick={() => updateTaskStatus(task._id, task.status === 'Completed' ? 'To Do' : 'Completed')}
                                        className={`size-6 rounded-md border flex items-center justify-center transition-colors ${task.status === 'Completed'
                                                ? 'bg-green-500 border-green-500 text-white'
                                                : 'border-slate-300 dark:border-slate-600 hover:border-primary text-transparent hover:text-primary/50'
                                            }`}
                                    >
                                        <span className="material-symbols-outlined text-sm font-bold">check</span>
                                    </button>
                                    <div>
                                        <p className={`font-semibold text-sm ${task.status === 'Completed' ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white'}`}>
                                            {task.title}
                                        </p>
                                        <p className="text-xs text-slate-500 truncate max-w-[200px] sm:max-w-xs">{task.project?.title || 'No Project'}</p>
                                    </div>
                                </div>

                                <div className="col-span-2 hidden md:flex items-center">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusColors[task.status] || statusColors['To Do']}`}>
                                        {task.status}
                                    </span>
                                </div>

                                <div className="col-span-2 hidden md:flex items-center gap-1.5 font-bold text-xs uppercase tracking-wide">
                                    <span className={`material-symbols-outlined text-sm ${priorityColors[task.priority] || priorityColors.low}`}>
                                        {task.priority === 'high' ? 'keyboard_double_arrow_up' : task.priority === 'medium' ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}
                                    </span>
                                    <span className={priorityColors[task.priority] || priorityColors.low}>{task.priority}</span>
                                </div>

                                <div className="col-span-2 hidden md:flex items-center text-sm text-slate-500 dark:text-slate-400 font-medium">
                                    {task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '-'}
                                </div>

                                <div className="col-span-1 md:col-span-1 flex items-center justify-end pr-2 relative">
                                    <button
                                        className="p-2 text-slate-400 hover:text-primary transition-colors opacity-0 group-hover:opacity-100"
                                        onClick={(e) => {
                                            // simple dropdown trigger logic can be added here
                                            const action = window.prompt("Type 'delete' to delete task, 'complete' to mark done.");
                                            if (action === 'delete') deleteTask(task._id);
                                            if (action === 'complete') updateTaskStatus(task._id, "Completed");
                                        }}
                                    >
                                        <span className="material-symbols-outlined">more_horiz</span>
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {totalPages > 1 && (
                    <div className="p-4 border-t border-primary/10 flex items-center justify-between text-sm text-slate-500 bg-slate-50 dark:bg-neutral-dark/30">
                        <p>Showing {((currentPage - 1) * tasksPerPage) + 1} to {Math.min(currentPage * tasksPerPage, filteredTasks.length)} of {filteredTasks.length} tasks</p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="px-4 py-2 font-semibold hover:text-primary disabled:opacity-50 disabled:hover:text-slate-500 transition-colors"
                            >
                                Previous
                            </button>
                            <button
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="px-4 py-2 bg-neutral-dark/50 text-white rounded-lg font-semibold hover:bg-primary transition-colors disabled:opacity-50"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-primary/20 to-accent-pink/5 border border-primary/20 rounded-2xl p-6 flex flex-col justify-center">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="size-12 rounded-xl bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/30">
                            <span className="material-symbols-outlined">assignment</span>
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Total Active</p>
                            <p className="text-3xl font-black text-slate-900 dark:text-white leading-none mt-1">{totalActive} <span className="text-xl font-bold text-slate-400">Tasks</span></p>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/5 border border-green-500/20 rounded-2xl p-6 flex flex-col justify-center">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="size-12 rounded-xl bg-green-500 flex items-center justify-center text-white shadow-lg shadow-green-500/30">
                            <span className="material-symbols-outlined">task_alt</span>
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Completed</p>
                            <p className="text-3xl font-black text-slate-900 dark:text-white leading-none mt-1">{completedCount} <span className="text-xl font-bold text-slate-400">Tasks</span></p>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/5 border border-amber-500/20 rounded-2xl p-6 flex flex-col justify-center">
                    <div className="flex items-center gap-4 mb-2">
                        <div className="size-12 rounded-xl bg-amber-500 flex items-center justify-center text-white shadow-lg shadow-amber-500/30">
                            <span className="material-symbols-outlined">warning</span>
                        </div>
                        <div>
                            <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Overdue</p>
                            <p className="text-3xl font-black text-slate-900 dark:text-white leading-none mt-1">{overdueCount} <span className="text-xl font-bold text-slate-400">Tasks</span></p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Tasks;
