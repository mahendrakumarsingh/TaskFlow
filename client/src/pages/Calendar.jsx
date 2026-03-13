import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Calendar = ({ user }) => {
    const navigate = useNavigate();
    const [view, setView] = useState('month'); // 'month', 'week', 'day'
    const [currentDate, setCurrentDate] = useState(new Date());
    const [events, setEvents] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showEventModal, setShowEventModal] = useState(false);
    const [selectedDate, setSelectedDate] = useState(new Date());

    // New Event Form State
    const [newEvent, setNewEvent] = useState({
        title: '',
        date: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '10:00',
        project: '',
        description: '',
        color: '#bc06f9'
    });

    useEffect(() => {
        fetchEvents();
    }, [currentDate]);

    const fetchEvents = async () => {
        setIsLoading(true);
        try {
            const year = currentDate.getFullYear();
            const month = currentDate.getMonth() + 1;

            const token = localStorage.getItem('token');
            const res = await fetch(`/api/events?month=${month}&year=${year}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (res.ok) {
                setEvents(await res.json());
            }
        } catch (error) {
            console.error('Error fetching events:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handlePrevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const handleToday = () => {
        const today = new Date();
        setCurrentDate(today);
        setSelectedDate(today);
    };

    const generateMonthGrid = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // Adjust firstDay so Monday is 0 instead of Sunday if desired, but sticking to standard Sunday=0 for simplicity,
        // though design says Mon, Tue, Wed...
        const startOffset = firstDay === 0 ? 6 : firstDay - 1; // Map Sun(0)->6, Mon(1)->0, etc.

        let grid = [];
        let dayCounter = 1;

        for (let i = 0; i < 6; i++) { // Max 6 rows
            let row = [];
            for (let j = 0; j < 7; j++) {
                if (i === 0 && j < startOffset) {
                    row.push(null); // Empty prepended cell
                } else if (dayCounter > daysInMonth) {
                    row.push(null); // Empty appended cell
                } else {
                    row.push(new Date(year, month, dayCounter));
                    dayCounter++;
                }
            }
            grid.push(row);
            if (dayCounter > daysInMonth) break;
        }

        return grid;
    };

    const getEventsForDate = (date) => {
        if (!date) return [];
        return events.filter(e => {
            const eDate = new Date(e.date);
            return eDate.getDate() === date.getDate() &&
                eDate.getMonth() === date.getMonth() &&
                eDate.getFullYear() === date.getFullYear();
        });
    };

    const isToday = (date) => {
        if (!date) return false;
        const today = new Date();
        return date.getDate() === today.getDate() &&
            date.getMonth() === today.getMonth() &&
            date.getFullYear() === today.getFullYear();
    };

    const isSelected = (date) => {
        if (!date) return false;
        return date.getDate() === selectedDate.getDate() &&
            date.getMonth() === selectedDate.getMonth() &&
            date.getFullYear() === selectedDate.getFullYear();
    };

    const onSubmitEvent = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const res = await fetch('/api/events', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(newEvent)
            });
            if (res.ok) {
                setShowEventModal(false);
                fetchEvents();
                // Reset form
                setNewEvent({ ...newEvent, title: '', description: '' });
            }
        } catch (error) {
            console.error(error);
        }
    };

    const selectedAgendaEvents = getEventsForDate(selectedDate);

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

    return (
        <div className="flex h-full max-w-[1600px] w-full mx-auto p-4 md:p-8 gap-8 overflow-hidden">

            {/* Main Calendar View Wrapper */}
            <div className="flex-1 flex flex-col min-w-0 bg-background-light dark:bg-background-dark">

                {/* Top Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                    <div className="flex items-center gap-4">
                        <button onClick={handlePrevMonth} className="text-slate-500 hover:text-white transition-colors size-8 flex items-center justify-center rounded-lg hover:bg-white/5">
                            <span className="material-symbols-outlined text-sm font-bold">arrow_back_ios_new</span>
                        </button>
                        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight w-40 text-center">
                            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                        </h1>
                        <button onClick={handleNextMonth} className="text-slate-500 hover:text-white transition-colors size-8 flex items-center justify-center rounded-lg hover:bg-white/5">
                            <span className="material-symbols-outlined text-sm font-bold">arrow_forward_ios</span>
                        </button>
                    </div>

                    <div className="flex items-center bg-[#180828] border border-primary/20 p-1 rounded-xl">
                        <button onClick={() => setView('day')} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${view === 'day' ? 'bg-primary text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}>Day</button>
                        <button onClick={() => setView('week')} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${view === 'week' ? 'bg-primary text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}>Week</button>
                        <button onClick={() => setView('month')} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${view === 'month' ? 'bg-primary text-white shadow-lg' : 'text-slate-500 hover:text-white'}`}>Month</button>
                    </div>

                    <div className="flex items-center gap-4 ml-auto">
                        <div className="flex items-center bg-[#180828] border border-primary/20 px-3 py-2 rounded-xl">
                            <span className="material-symbols-outlined text-slate-500 text-sm mr-2">search</span>
                            <input type="text" placeholder="Search events..." className="bg-transparent border-none focus:ring-0 text-sm text-white placeholder:text-slate-500 w-40 outline-none" />
                        </div>

                        <button onClick={handleToday} className="px-5 py-2 border border-primary/20 text-slate-300 font-bold text-sm rounded-xl hover:bg-primary/10 transition-colors bg-[#180828]">
                            Today
                        </button>

                        <button onClick={() => setShowEventModal(true)} className="px-5 py-2 bg-primary hover:bg-primary/90 text-white font-bold text-sm rounded-xl shadow-lg shadow-primary/30 transition-all flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm">add_circle</span> New Event
                        </button>
                    </div>
                </div>

                {/* Calendar Grid (Month View) */}
                {view === 'month' && (
                    <div className="flex-1 flex flex-col bg-background-light dark:bg-neutral-dark/40 border border-primary/10 rounded-2xl overflow-hidden">

                        {/* Days Header */}
                        <div className="grid grid-cols-7 border-b border-primary/10 bg-primary/5">
                            {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((day, idx) => (
                                <div key={idx} className="py-4 text-center text-xs font-black tracking-widest text-[#bc06f9] uppercase">
                                    {day}
                                </div>
                            ))}
                        </div>

                        {/* Grid Body */}
                        <div className="flex-1 flex flex-col h-0 opacity-100">
                            {isLoading ? (
                                <div className="flex-1 flex items-center justify-center">
                                    <span className="material-symbols-outlined animate-spin text-4xl text-primary/30">autorenew</span>
                                </div>
                            ) : (
                                generateMonthGrid().map((row, rowIndex) => (
                                    <div key={rowIndex} className="flex-1 grid grid-cols-7 border-b border-primary/5 last:border-0 min-h-[100px]">
                                        {row.map((date, colIndex) => {
                                            const dayEvents = getEventsForDate(date);
                                            return (
                                                <div
                                                    key={colIndex}
                                                    onClick={() => date && setSelectedDate(date)}
                                                    className={`border-r border-primary/5 last:border-0 p-2 cursor-pointer transition-colors relative flex flex-col gap-1 overflow-hidden group hover:bg-primary/5
                                 ${!date ? 'bg-black/10' : ''} 
                                 ${isSelected(date) ? 'bg-primary/10' : ''}
                               `}
                                                >
                                                    {date && (
                                                        <>
                                                            <div className="flex justify-between items-start mb-1">
                                                                <span className={`text-sm font-bold size-7 flex items-center justify-center rounded-full z-10 
                                           ${isToday(date) ? 'bg-[#bc06f9] text-white shadow-lg shadow-primary/30' : 'text-slate-400 group-hover:text-white'}
                                        `}>
                                                                    {date.getDate()}
                                                                </span>
                                                            </div>

                                                            {/* Custom events rendering max 3 visible + overflow tag */}
                                                            {dayEvents.slice(0, 3).map(event => (
                                                                <div key={event._id} className="text-[10px] font-bold text-white px-2 py-1 rounded truncate relative overflow-hidden" style={{ backgroundColor: event.color + '40', borderLeft: `3px solid ${event.color}` }}>
                                                                    {event.title}
                                                                </div>
                                                            ))}
                                                            {dayEvents.length > 3 && (
                                                                <div className="text-[10px] font-bold text-slate-500 px-1">+ {dayEvents.length - 3} more</div>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            )
                                        })}
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* Simple placeholder for Week and Day views */}
                {view !== 'month' && (
                    <div className="flex-1 flex items-center justify-center border border-primary/10 rounded-2xl bg-neutral-dark/20 text-slate-500 font-bold">
                        {view === 'week' ? 'Week' : 'Day'} View Matrix is Active
                    </div>
                )}

            </div>

            {/* Right Sidebar (Agenda) */}
            <div className="w-[320px] flex-shrink-0 flex flex-col gap-6 overflow-y-auto pr-2 custom-scrollbar hidden xl:flex">

                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Agenda</h2>
                    <button className="text-xs font-bold text-primary hover:text-primary/80 transition-colors uppercase tracking-widest">View All</button>
                </div>

                <div>
                    <h3 className="text-[10px] font-black tracking-widest text-slate-500 uppercase mb-4">
                        {isToday(selectedDate) ? 'TODAY, ' : ''} {monthNames[selectedDate.getMonth()].toUpperCase().substring(0, 3)} {selectedDate.getDate()}
                    </h3>

                    {isLoading ? (
                        <div className="text-sm text-slate-500 text-center py-4">Loading agenda...</div>
                    ) : selectedAgendaEvents.length === 0 ? (
                        <div className="text-sm border border-dashed border-slate-700 bg-black/20 text-slate-500 text-center py-8 rounded-xl font-bold">No events scheduled.</div>
                    ) : (
                        <div className="space-y-4">
                            {selectedAgendaEvents.map(event => (
                                <div key={event._id} className="flex gap-4 group">
                                    <div className="text-xs font-black text-white mt-1 w-10 shrink-0">{event.startTime || 'All Day'}</div>
                                    <div className="flex-1 bg-background-light dark:bg-[#1e1325] border border-primary/10 rounded-xl p-4 transition-all hover:border-primary/40 relative overflow-hidden shadow-lg shadow-black/20">
                                        <div className="absolute left-0 top-0 bottom-0 w-1" style={{ backgroundColor: event.color }}></div>
                                        <div className="flex justify-between items-start mb-2">
                                            <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight" style={{ color: event.color }}>{event.title}</h4>
                                            <button className="text-slate-500 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                                <span className="material-symbols-outlined text-[14px]">edit</span>
                                            </button>
                                        </div>
                                        {event.project && (
                                            <p className="text-[11px] text-slate-400 font-medium mb-3">Project: {event.project}</p>
                                        )}
                                        {event.description && (
                                            <p className="text-[11px] text-slate-400 font-medium mb-3">{event.description}</p>
                                        )}
                                        <div className="flex -space-x-2">
                                            <div className="size-6 rounded-full bg-primary/20 border border-[#1e1325] flex items-center justify-center text-[10px] font-bold text-primary">A</div>
                                            <div className="size-6 rounded-full bg-blue-500/20 border border-[#1e1325] flex items-center justify-center text-[10px] font-bold text-blue-500">M</div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="mt-8 border-t border-primary/10 pt-8">
                    <div className="bg-background-light dark:bg-[#180828] border border-[#bc06f9]/20 rounded-xl p-5 relative overflow-hidden group">
                        <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                            <span className="material-symbols-outlined text-[100px]">flag</span>
                        </div>
                        <h3 className="text-sm font-bold text-white mb-1">Monthly Goal</h3>
                        <p className="text-[11px] text-slate-400 font-medium mb-4">Complete 4 high-priority launches</p>
                        <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden mb-2">
                            <div className="h-full bg-[#bc06f9] rounded-full w-[75%] shadow-[0_0_10px_rgba(188,6,249,0.5)]"></div>
                        </div>
                        <p className="text-[10px] font-black text-[#bc06f9] uppercase tracking-widest text-right">75% Achieved</p>
                    </div>
                </div>
            </div>

            {/* New Event Modal */}
            {showEventModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-background-light dark:bg-neutral-dark border border-primary/20 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
                        <button onClick={() => setShowEventModal(false)} className="absolute top-4 right-4 text-slate-500 hover:text-white">
                            <span className="material-symbols-outlined">close</span>
                        </button>

                        <h2 className="text-xl font-bold text-white mb-6">Create New Event</h2>

                        <form onSubmit={onSubmitEvent} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-1">Event Title</label>
                                <input type="text" required value={newEvent.title} onChange={e => setNewEvent({ ...newEvent, title: e.target.value })} className="w-full bg-black/40 border border-primary/10 rounded-lg px-4 py-2 text-white focus:border-primary/50 outline-none transition-colors text-sm" placeholder="E.g., Client Presentation" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 mb-1">Date</label>
                                    <input type="date" required value={newEvent.date} onChange={e => setNewEvent({ ...newEvent, date: e.target.value })} className="w-full bg-black/40 border border-primary/10 rounded-lg px-4 py-2 text-white focus:border-primary/50 outline-none transition-colors text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 mb-1">Color Marker</label>
                                    <select value={newEvent.color} onChange={e => setNewEvent({ ...newEvent, color: e.target.value })} className="w-full bg-black/40 border border-primary/10 rounded-lg px-4 py-2 text-white focus:border-primary/50 outline-none transition-colors text-sm">
                                        <option value="#bc06f9">Purple (Primary)</option>
                                        <option value="#3b82f6">Blue (Development)</option>
                                        <option value="#f59e0b">Orange (Meeting)</option>
                                        <option value="#10b981">Green (Testing)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 mb-1">Start Time</label>
                                    <input type="time" value={newEvent.startTime} onChange={e => setNewEvent({ ...newEvent, startTime: e.target.value })} className="w-full bg-black/40 border border-primary/10 rounded-lg px-4 py-2 text-white focus:border-primary/50 outline-none transition-colors text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 mb-1">End Time</label>
                                    <input type="time" value={newEvent.endTime} onChange={e => setNewEvent({ ...newEvent, endTime: e.target.value })} className="w-full bg-black/40 border border-primary/10 rounded-lg px-4 py-2 text-white focus:border-primary/50 outline-none transition-colors text-sm" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-1">Project</label>
                                <input type="text" value={newEvent.project} onChange={e => setNewEvent({ ...newEvent, project: e.target.value })} className="w-full bg-black/40 border border-primary/10 rounded-lg px-4 py-2 text-white focus:border-primary/50 outline-none transition-colors text-sm" placeholder="E.g., Web Redesign" />
                            </div>

                            <button type="submit" className="w-full py-3 mt-4 bg-primary hover:bg-primary/90 text-white font-bold text-sm rounded-xl shadow-lg shadow-primary/30 transition-all">
                                Save Event
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Calendar;
