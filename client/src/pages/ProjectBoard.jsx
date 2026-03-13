import React, { useState, useEffect } from 'react';

const ProjectBoard = ({ project, onBack }) => {
  const [tasks, setTasks] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    assignedTo: ''
  });

  useEffect(() => {
    fetchTasks();
  }, [project]);

  const fetchTasks = async () => {
    const token = localStorage.getItem('token');
    const res = await fetch(`/api/tasks/${project._id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    setTasks(data);
  };

  const createTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    const token = localStorage.getItem('token');
    const taskData = {
      title: newTask.title,
      description: newTask.description,
      priority: newTask.priority,
      project: project._id
    };

    if (newTask.dueDate) {
      taskData.dueDate = newTask.dueDate;
    }

    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(taskData)
      });

      if (res.ok) {
        setShowModal(false);
        setNewTask({ title: '', description: '', priority: 'medium', dueDate: '', assignedTo: '' });
        fetchTasks();
      } else {
        const error = await res.json();
        alert(error.message || 'Failed to create task');
      }
    } catch (error) {
      alert('Network error');
    }
  };

  const updateTaskStatus = async (taskId, status) => {
    setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status } : t));

    const token = localStorage.getItem('token');
    await fetch(`/api/tasks/${taskId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });
    fetchTasks();
  };

  const getTasksByStatus = (status) => tasks.filter(task => task.status === status);

  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, status) => {
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      updateTaskStatus(taskId, status);
    }
  };

  const priorityColors = {
    high: 'text-red-500 bg-red-500/10 border-red-500/20',
    medium: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
    low: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
  };

  const TaskCard = ({ task }) => (
    <div
      draggable
      onDragStart={(e) => handleDragStart(e, task._id)}
      className="bg-background-light dark:bg-background-dark border border-primary/10 rounded-xl p-4 mb-4 cursor-grab active:cursor-grabbing hover:border-primary/30 transition-colors shadow-sm"
    >
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">{task.title}</h4>
      </div>
      <p className="text-slate-500 text-xs mb-3 line-clamp-2">{task.description}</p>
      <div className="flex justify-between items-end border-t border-primary/5 pt-3 mt-3">
        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${priorityColors[task.priority] || priorityColors.medium}`}>
          {task.priority || 'medium'}
        </span>
        {task.dueDate && (
          <div className="text-[10px] text-slate-500 flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">schedule</span>
            {new Date(task.dueDate).toLocaleDateString()}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <section className="h-full flex flex-col">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">{project.title}</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">{project.description}</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/30 transition-transform active:scale-95"
        >
          <span className="material-symbols-outlined text-xl">add_task</span>
          Add Task
        </button>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-fr">
        {/* To Do Column */}
        <div
          className="flex flex-col bg-neutral-light/50 dark:bg-neutral-dark/30 rounded-2xl border border-primary/5 p-4"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, 'todo')}
        >
          <div className="flex items-center justify-between mb-4 px-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="size-2 rounded-full bg-slate-400"></span> To Do
            </h2>
            <span className="text-xs font-bold text-slate-500 bg-background-light dark:bg-background-dark px-2 py-1 rounded-full">{getTasksByStatus('todo').length}</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {getTasksByStatus('todo').map(task => <TaskCard key={task._id} task={task} />)}
          </div>
        </div>

        {/* In Progress Column */}
        <div
          className="flex flex-col bg-neutral-light/50 dark:bg-neutral-dark/30 rounded-2xl border border-primary/5 p-4"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, 'inprogress')}
        >
          <div className="flex items-center justify-between mb-4 px-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="size-2 rounded-full bg-blue-500"></span> In Progress
            </h2>
            <span className="text-xs font-bold text-slate-500 bg-background-light dark:bg-background-dark px-2 py-1 rounded-full">{getTasksByStatus('inprogress').length}</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {getTasksByStatus('inprogress').map(task => <TaskCard key={task._id} task={task} />)}
          </div>
        </div>

        {/* Done Column */}
        <div
          className="flex flex-col bg-neutral-light/50 dark:bg-neutral-dark/30 rounded-2xl border border-primary/5 p-4"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, 'done')}
        >
          <div className="flex items-center justify-between mb-4 px-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span className="size-2 rounded-full bg-emerald-500"></span> Done
            </h2>
            <span className="text-xs font-bold text-slate-500 bg-background-light dark:bg-background-dark px-2 py-1 rounded-full">{getTasksByStatus('done').length}</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {getTasksByStatus('done').map(task => <TaskCard key={task._id} task={task} />)}
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-background-dark/80 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-background-light dark:bg-neutral-dark border border-primary/20 p-8 rounded-2xl w-full max-w-md shadow-2xl">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Create New Task</h2>
            <form onSubmit={createTask} className="space-y-6">
              <input
                type="text"
                placeholder="Task Title"
                className="w-full p-4 bg-transparent border border-primary/20 text-slate-900 dark:text-white placeholder-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                required
              />
              <textarea
                placeholder="Description"
                rows={3}
                className="w-full p-4 bg-transparent border border-primary/20 text-slate-900 dark:text-white placeholder-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none"
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              />
              <select
                className="w-full p-4 bg-transparent border border-primary/20 text-slate-900 dark:text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                value={newTask.priority}
                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
              >
                <option value="low" className="text-slate-900">Low Priority</option>
                <option value="medium" className="text-slate-900">Medium Priority</option>
                <option value="high" className="text-slate-900">High Priority</option>
              </select>
              <input
                type="date"
                className="w-full p-4 bg-transparent border border-primary/20 text-slate-900 dark:text-white placeholder-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                value={newTask.dueDate}
                onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
              />

              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-primary text-white p-4 rounded-xl font-bold hover:bg-primary/90 transform hover:scale-[1.02] transition-all duration-200"
                >
                  Create Task
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-transparent border border-primary/20 text-slate-900 dark:text-white p-4 rounded-xl font-bold hover:bg-primary/5 transition-all duration-200"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};

export default ProjectBoard;