const Sclass = require('../models/sclassSchema.js');
const Student = require('../models/studentSchema.js');
const Subject = require('../models/subjectSchema.js');
const Teacher = require('../models/teacherSchema.js');

// Create a new class
const sclassCreate = async (req, res) => {
    try {
        const { sclassName, adminID } = req.body;

        if (!sclassName || !adminID) {
            return res.status(400).json({ message: "Class name and adminID are required" });
        }

        const existingSclass = await Sclass.findOne({ sclassName, school: adminID });
        if (existingSclass) {
            return res.status(409).json({ message: "This class name already exists" });
        }

        const sclass = new Sclass({ sclassName, school: adminID });
        const result = await sclass.save();

        res.status(201).json(result);
    } catch (err) {
        res.status(500).json({ message: "Error creating class", error: err.message });
    }
};

// Get all classes for a school
const sclassList = async (req, res) => {
    try {
        const sclasses = await Sclass.find({ school: req.params.id });
        if (!sclasses.length) {
            return res.status(404).json({ message: "No classes found" });
        }
        res.json(sclasses);
    } catch (err) {
        res.status(500).json({ message: "Error fetching classes", error: err.message });
    }
};

// Get class details
const getSclassDetail = async (req, res) => {
    try {
        const sclass = await Sclass.findById(req.params.id).populate("school", "schoolName");
        if (!sclass) {
            return res.status(404).json({ message: "Class not found" });
        }
        res.json(sclass);
    } catch (err) {
        res.status(500).json({ message: "Error fetching class details", error: err.message });
    }
};

// Get all students of a class
const getSclassStudents = async (req, res) => {
    try {
        const students = await Student.find({ sclassName: req.params.id }).select("-password");
        if (!students.length) {
            return res.status(404).json({ message: "No students found" });
        }
        res.json(students);
    } catch (err) {
        res.status(500).json({ message: "Error fetching students", error: err.message });
    }
};

// Delete a single class and related data
const deleteSclass = async (req, res) => {
    try {
        const deletedClass = await Sclass.findByIdAndDelete(req.params.id);
        if (!deletedClass) {
            return res.status(404).json({ message: "Class not found" });
        }

        await Promise.all([
            Student.deleteMany({ sclassName: req.params.id }),
            Subject.deleteMany({ sclassName: req.params.id }),
            Teacher.deleteMany({ teachSclass: req.params.id })
        ]);

        res.json({ message: "Class and related data deleted", deletedClass });
    } catch (error) {
        res.status(500).json({ message: "Error deleting class", error: error.message });
    }
};

// Delete all classes for a school and related data
const deleteSclasses = async (req, res) => {
    try {
        const deletedClasses = await Sclass.deleteMany({ school: req.params.id });
        if (deletedClasses.deletedCount === 0) {
            return res.status(404).json({ message: "No classes found to delete" });
        }

        await Promise.all([
            Student.deleteMany({ school: req.params.id }),
            Subject.deleteMany({ school: req.params.id }),
            Teacher.deleteMany({ school: req.params.id })
        ]);

        res.json({ message: "All classes and related data deleted", deletedCount: deletedClasses.deletedCount });
    } catch (error) {
        res.status(500).json({ message: "Error deleting classes", error: error.message });
    }
};

module.exports = {
    sclassCreate,
    sclassList,
    deleteSclass,
    deleteSclasses,
    getSclassDetail,
    getSclassStudents
};
