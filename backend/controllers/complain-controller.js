const Complain = require('../models/complainSchema.js');

// Create a new complaint
const complainCreate = async (req, res) => {
    try {
        if (!req.body || !req.body.school || !req.body.user) {
            return res.status(400).json({ message: "School and user information are required" });
        }

        const complain = new Complain(req.body);
        const result = await complain.save();

        res.status(201).json(result);
    } catch (err) {
        res.status(500).json({ message: "Error creating complaint", error: err.message });
    }
};

// Get complaints for a school
const complainList = async (req, res) => {
    try {
        const complains = await Complain.find({ school: req.params.id })
            .populate("user", "name");

        if (!complains.length) {
            return res.status(404).json({ message: "No complaints found" });
        }

        res.json(complains);
    } catch (err) {
        res.status(500).json({ message: "Error fetching complaints", error: err.message });
    }
};

module.exports = {
    complainCreate,
    complainList
};
