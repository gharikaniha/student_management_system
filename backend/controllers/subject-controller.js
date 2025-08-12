const Subject = require('../models/subjectSchema.js');
const Teacher = require('../models/teacherSchema.js');
const Student = require('../models/studentSchema.js');

// CREATE SUBJECT(S)
const subjectCreate = async (req, res) => {
    try {
        if (!req.body.adminID || !req.body.sclassName || !Array.isArray(req.body.subjects)) {
            return res.status(400).json({ message: "Missing required fields" });
        }

        const subjects = req.body.subjects.map(subject => ({
            subName: subject.subName,
            subCode: subject.subCode,
            sessions: subject.sessions,
            sclassName: req.body.sclassName,
            school: req.body.adminID
        }));

        // Check for duplicate subCodes within the request
        const duplicateCodes = subjects
            .map(s => s.subCode)
            .filter((code, index, arr) => arr.indexOf(code) !== index);

        if (duplicateCodes.length > 0) {
            return res.status(400).json({ message: `Duplicate subCode(s) in request: ${duplicateCodes.join(', ')}` });
        }

        // Check for existing subCodes in DB for the same school
        const existing = await Subject.find({
            subCode: { $in: subjects.map(s => s.subCode) },
            school: req.body.adminID
        });

        if (existing.length > 0) {
            return res.status(400).json({
                message: `SubCode(s) already exist: ${existing.map(s => s.subCode).join(', ')}`
            });
        }

        const result = await Subject.insertMany(subjects);
        res.status(201).json(result);

    } catch (err) {
        res.status(500).json(err);
    }
};

// GET ALL SUBJECTS BY SCHOOL
const allSubjects = async (req, res) => {
    try {
        const subjects = await Subject.find({ school: req.params.id })
            .populate("sclassName", "sclassName");

        if (!subjects.length) {
            return res.status(404).json({ message: "No subjects found" });
        }
        res.json(subjects);
    } catch (err) {
        res.status(500).json(err);
    }
};

// GET SUBJECTS BY CLASS
const classSubjects = async (req, res) => {
    try {
        const subjects = await Subject.find({ sclassName: req.params.id });
        if (!subjects.length) {
            return res.status(404).json({ message: "No subjects found" });
        }
        res.json(subjects);
    } catch (err) {
        res.status(500).json(err);
    }
};

// GET SUBJECTS WITHOUT TEACHER
const freeSubjectList = async (req, res) => {
    try {
        const subjects = await Subject.find({ sclassName: req.params.id, teacher: { $exists: false } });
        if (!subjects.length) {
            return res.status(404).json({ message: "No subjects found" });
        }
        res.json(subjects);
    } catch (err) {
        res.status(500).json(err);
    }
};

// GET SINGLE SUBJECT DETAIL
const getSubjectDetail = async (req, res) => {
    try {
        let subject = await Subject.findById(req.params.id)
            .populate("sclassName", "sclassName")
            .populate("teacher", "name");

        if (!subject) {
            return res.status(404).json({ message: "No subject found" });
        }
        res.json(subject);
    } catch (err) {
        res.status(500).json(err);
    }
};

// DELETE SINGLE SUBJECT
const deleteSubject = async (req, res) => {
    try {
        const deletedSubject = await Subject.findByIdAndDelete(req.params.id);
        if (!deletedSubject) {
            return res.status(404).json({ message: "Subject not found" });
        }

        await Teacher.updateMany(
            { teachSubject: deletedSubject._id },
            { $unset: { teachSubject: "" } }
        );

        await Student.updateMany({}, { $pull: { examResult: { subName: deletedSubject._id }, attendance: { subName: deletedSubject._id } } });

        res.json(deletedSubject);
    } catch (error) {
        res.status(500).json(error);
    }
};

// DELETE ALL SUBJECTS BY SCHOOL
const deleteSubjects = async (req, res) => {
    try {
        const subjectsToDelete = await Subject.find({ school: req.params.id });
        if (!subjectsToDelete.length) {
            return res.status(404).json({ message: "No subjects found to delete" });
        }

        const subjectIds = subjectsToDelete.map(s => s._id);
        await Subject.deleteMany({ _id: { $in: subjectIds } });

        await Teacher.updateMany(
            { teachSubject: { $in: subjectIds } },
            { $unset: { teachSubject: "" } }
        );

        await Student.updateMany({}, { $set: { examResult: null, attendance: null } });

        res.json({ message: "Subjects deleted", deletedCount: subjectIds.length });
    } catch (error) {
        res.status(500).json(error);
    }
};

// DELETE SUBJECTS BY CLASS
const deleteSubjectsByClass = async (req, res) => {
    try {
        const subjectsToDelete = await Subject.find({ sclassName: req.params.id });
        if (!subjectsToDelete.length) {
            return res.status(404).json({ message: "No subjects found to delete" });
        }

        const subjectIds = subjectsToDelete.map(s => s._id);
        await Subject.deleteMany({ _id: { $in: subjectIds } });

        await Teacher.updateMany(
            { teachSubject: { $in: subjectIds } },
            { $unset: { teachSubject: "" } }
        );

        await Student.updateMany({}, { $set: { examResult: null, attendance: null } });

        res.json({ message: "Subjects deleted", deletedCount: subjectIds.length });
    } catch (error) {
        res.status(500).json(error);
    }
};

module.exports = {
    subjectCreate,
    allSubjects,
    classSubjects,
    freeSubjectList,
    getSubjectDetail,
    deleteSubject,
    deleteSubjects,
    deleteSubjectsByClass
};
