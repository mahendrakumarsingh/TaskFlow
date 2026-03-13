const Event = require('../models/Event');

const createEvent = async (req, res) => {
    try {
        const { title, date, startTime, endTime, project, description, color } = req.body;
        const newEvent = await Event.create({
            title,
            date,
            startTime,
            endTime,
            project,
            description,
            color,
            user: req.user._id
        });
        res.status(201).json(newEvent);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getEvents = async (req, res) => {
    try {
        const filter = { user: req.user._id };

        // Support filtering by month/year
        if (req.query.month && req.query.year) {
            const year = parseInt(req.query.year);
            const month = parseInt(req.query.month) - 1; // 0-indexed
            const startDate = new Date(year, month, 1);
            const endDate = new Date(year, month + 1, 0, 23, 59, 59, 999);
            filter.date = { $gte: startDate, $lte: endDate };
        } else if (req.query.date) {
            // filtering by specific date YYYY-MM-DD
            const targetDate = new Date(req.query.date);
            const startOfDay = new Date(targetDate);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(targetDate);
            endOfDay.setHours(23, 59, 59, 999);
            filter.date = { $gte: startOfDay, $lte: endOfDay };
        }

        const events = await Event.find(filter).sort({ date: 1, startTime: 1 });
        res.json(events);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const updateEvent = async (req, res) => {
    try {
        const event = await Event.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            req.body,
            { new: true }
        );
        if (!event) return res.status(404).json({ message: 'Event not found' });
        res.json(event);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!event) return res.status(404).json({ message: 'Event not found' });
        res.json({ message: 'Event deleted' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = { createEvent, getEvents, updateEvent, deleteEvent };
