const Notice = require('../models/noticeSchema.js');

// CREATE NOTICE
const noticeCreate = async (req, res) => {
    try {
        const { title, description, adminID } = req.body;

        if (!title || !description || !adminID) {
            return res.status(400).json({ message: "Title, description, and adminID are required" });
        }

        const notice = new Notice({
            ...req.body,
            school: adminID
        });

        const result = await notice.save();
        res.status(201).json(result);
    } catch (err) {
        res.status(500).json({ message: "Error creating notice", error: err.message });
    }
};

// LIST NOTICES
const noticeList = async (req, res) => {
    try {
        const notices = await Notice.find({ school: req.params.id });

        if (!notices.length) {
            return res.status(404).json({ message: "No notices found" });
        }

        res.json(notices);
    } catch (err) {
        res.status(500).json({ message: "Error fetching notices", error: err.message });
    }
};

// UPDATE NOTICE
const updateNotice = async (req, res) => {
    try {
        const result = await Notice.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );

        if (!result) {
            return res.status(404).json({ message: "Notice not found" });
        }

        res.json(result);
    } catch (err) {
        res.status(500).json({ message: "Error updating notice", error: err.message });
    }
};

// DELETE SINGLE NOTICE
const deleteNotice = async (req, res) => {
    try {
        const result = await Notice.findByIdAndDelete(req.params.id);

        if (!result) {
            return res.status(404).json({ message: "Notice not found" });
        }

        res.json({ message: "Notice deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: "Error deleting notice", error: err.message });
    }
};

// DELETE ALL NOTICES FOR A SCHOOL
const deleteNotices = async (req, res) => {
    try {
        const result = await Notice.deleteMany({ school: req.params.id });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: "No notices found to delete" });
        }

        res.json({ message: `${result.deletedCount} notices deleted successfully` });
    } catch (err) {
        res.status(500).json({ message: "Error deleting notices", error: err.message });
    }
};

module.exports = {
    noticeCreate,
    noticeList,
    updateNotice,
    deleteNotice,
    deleteNotices
};
