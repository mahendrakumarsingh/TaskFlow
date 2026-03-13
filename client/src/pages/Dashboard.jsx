import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Dashboard = ({ user }) => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newProject, setNewProject] = useState({ title: '', description: '' });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch('/api/projects', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        const data = await res.json();
        setProjects(data);
      } else {
        setProjects([]);
      }
    } catch (error) {
      setProjects([]);
    }
  };

  const createProject = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');

    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(newProject)
    });

    if (res.ok) {
      setShowModal(false);
      setNewProject({ title: '', description: '' });
      fetchProjects();
    }
  };

  const getStyleVars = (idx) => {
    const styles = [
      { color: "text-primary", bg: "bg-primary/20", pillBg: "bg-primary/10 border-primary/20", bar: "bg-primary", groupText: "group-hover:text-primary" },
      { color: "text-amber-500", bg: "bg-amber-500/20", pillBg: "bg-amber-500/10 border-amber-500/20", bar: "bg-amber-500", groupText: "group-hover:text-amber-500" },
      { color: "text-blue-500", bg: "bg-blue-500/20", pillBg: "bg-blue-500/10 border-blue-500/20", bar: "bg-blue-500", groupText: "group-hover:text-blue-500" },
      { color: "text-emerald-500", bg: "bg-emerald-500/20", pillBg: "bg-emerald-500/10 border-emerald-500/20", bar: "bg-emerald-500", groupText: "group-hover:text-emerald-500" },
      { color: "text-purple-500", bg: "bg-purple-500/20", pillBg: "bg-purple-500/10 border-purple-500/20", bar: "bg-purple-500", groupText: "group-hover:text-purple-500" },
    ];
    return styles[idx % styles.length];
  };

  return (
    <section className="p-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Welcome back, {user?.name || 'User'}!</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">You have <span className="text-primary font-bold">{projects.length} projects</span> active this month.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary/30 transition-transform active:scale-95"
        >
          <span className="material-symbols-outlined text-xl">add</span>
          New Project
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {projects.map((project, idx) => {
          const s = getStyleVars(idx);
          const progress = Math.floor(Math.random() * 80) + 20;

          return (
            <div
              key={project._id}
              onClick={() => navigate(`/projects/${project._id}`)}
              className="group relative bg-background-light dark:bg-neutral-dark/40 border border-primary/5 dark:border-primary/10 hover:border-primary/40 rounded-2xl p-6 transition-all shadow-xl shadow-black/5 cursor-pointer"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`size-12 rounded-xl flex items-center justify-center ${s.bg} ${s.color}`}>
                  <span className="material-symbols-outlined">work</span>
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${s.pillBg} ${s.color}`}>Active</span>
              </div>
              <h3 className={`text-lg font-bold text-slate-900 dark:text-white ${s.groupText} transition-colors`}>{project.title}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 mb-6 line-clamp-2">{project.description || 'No description provided.'}</p>

              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-slate-400">Project Progress</span>
                  <span className={`${s.color}`}>{progress}%</span>
                </div>
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className={`h-full ${s.bar} rounded-full`} style={{ width: `${progress}%` }}></div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-primary/5">
                <div className="flex items-center gap-2">
                  <div className="size-7 rounded-full bg-primary/20 border-2 border-neutral-dark flex items-center justify-center text-[10px] font-bold text-primary">
                    {project.createdBy?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                </div>
                <div className="text-[10px] font-medium text-slate-500 flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm">schedule</span>
                  In Progress
                </div>
              </div>
            </div>
          )
        })}

        <div onClick={() => setShowModal(true)} className="group relative bg-background-light dark:bg-neutral-dark/40 border border-dashed border-primary/20 hover:border-primary/50 rounded-2xl p-6 transition-all flex flex-col items-center justify-center text-center cursor-pointer min-h-[280px]">
          <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4 group-hover:scale-110 transition-transform">
            <span className="material-symbols-outlined text-3xl">add</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Create New Project</h3>
          <p className="text-slate-500 text-sm mt-2">Start a new journey with TaskFlow's advanced tools.</p>
        </div>
      </div>

      <div className="mt-12 w-full">
        {/* Recent Activity */}
        <div className="w-full bg-background-light dark:bg-neutral-dark/40 rounded-2xl border border-primary/10 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Recent Activity</h3>
            <button className="text-xs font-bold text-primary hover:underline">View all</button>
          </div>
          <div className="space-y-6">
            <div className="flex gap-4">
              <div className="size-10 rounded-full bg-primary/20 flex items-center justify-center text-primary flex-shrink-0">
                <span className="material-symbols-outlined text-lg">history_edu</span>
              </div>
              <div>
                <p className="text-sm font-medium"><span className="text-primary font-bold">{user?.name || "System"}</span> logged in to Taskflow</p>
                <p className="text-xs text-slate-500 mt-1">Just now</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-background-dark/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-background-light dark:bg-neutral-dark border border-primary/20 p-8 rounded-2xl w-full max-w-md shadow-2xl">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Create New Project</h2>
            <form onSubmit={createProject} className="space-y-6">
              <div>
                <input
                  type="text"
                  placeholder="Project Title"
                  className="w-full p-4 bg-transparent border border-primary/20 text-slate-900 dark:text-white placeholder-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  value={newProject.title}
                  onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <textarea
                  placeholder="Project Description"
                  rows={4}
                  className="w-full p-4 bg-transparent border border-primary/20 text-slate-900 dark:text-white placeholder-slate-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all resize-none"
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-primary text-white p-4 rounded-xl font-bold hover:bg-primary/90 transform hover:scale-[1.02] transition-all duration-200"
                >
                  Create Project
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

export default Dashboard;