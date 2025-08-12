const bcrypt = require('bcrypt');
const Admin = require('../models/adminSchema.js');
const Sclass = require('../models/sclassSchema.js');
const Student = require('../models/studentSchema.js');
const Teacher = require('../models/teacherSchema.js');
const Subject = require('../models/subjectSchema.js');
const Notice = require('../models/noticeSchema.js');
const Complain = require('../models/complainSchema.js');

// REGISTER ADMIN
const adminRegister = async (req, res) => {
    try {
        const { email, schoolName, password } = req.body;

        if (!email || !schoolName || !password) {
            return res.status(400).json({ message: "Email, school name, and password are required" });
        }

        const existingAdminByEmail = await Admin.findOne({ email });
        if (existingAdminByEmail) {
            return res.status(409).json({ message: 'Email already exists' });
        }

        const existingSchool = await Admin.findOne({ schoolName });
        if (existingSchool) {
            return res.status(409).json({ message: 'School name already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPass = await bcrypt.hash(password, salt);

        const admin = new Admin({
            ...req.body,
            password: hashedPass
        });

        let result = await admin.save();
        result.password = undefined;

        res.status(201).json(result);
    } catch (err) {
        res.status(500).json({ message: "Error registering admin", error: err.message });
    }
};

// LOGIN ADMIN
const adminLogIn = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    try {
        let admin = await Admin.findOne({ email });
        if (!admin) {
            return res.status(404).json({ message: "User not found" });
        }

        const validated = await bcrypt.compare(password, admin.password);
        if (!validated) {
            return res.status(401).json({ message: "Invalid password" });
        }

        admin.password = undefined;
        res.json(admin);
    } catch (err) {
        res.status(500).json({ message: "Error logging in", error: err.message });
    }
};

// GET ADMIN DETAILS
const getAdminDetail = async (req, res) => {
    try {
        let admin = await Admin.findById(req.params.id);
        if (!admin) {
            return res.status(404).json({ message: "No admin found" });
        }

        admin.password = undefined;
        res.json(admin);
    } catch (err) {
        res.status(500).json({ message: "Error fetching admin details", error: err.message });
    }
};

// DELETE ADMIN (and all linked data)
const deleteAdmin = async (req, res) => {
    try {
        const result = await Admin.findByIdAndDelete(req.params.id);
        if (!result) {
            return res.status(404).json({ message: "Admin not found" });
        }

        await Promise.all([
            Sclass.deleteMany({ school: req.params.id }),
            Student.deleteMany({ school: req.params.id }),
            Teacher.deleteMany({ school: req.params.id }),
            Subject.deleteMany({ school: req.params.id }),
            Notice.deleteMany({ school: req.params.id }),
            Complain.deleteMany({ school: req.params.id })
        ]);

        res.json({ message: "Admin and all related data deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: "Error deleting admin", error: err.message });
    }
};

// UPDATE ADMIN
const updateAdmin = async (req, res) => {
    try {
        if (req.body.password) {
            const salt = await bcrypt.genSalt(10);
            req.body.password = await bcrypt.hash(req.body.password, salt);
        }

        let result = await Admin.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );

        if (!result) {
            return res.status(404).json({ message: "Admin not found" });
        }

        result.password = undefined;
        res.json(result);
    } catch (err) {
        res.status(500).json({ message: "Error updating admin", error: err.message });
    }
};

module.exports = {
    adminRegister,
    adminLogIn,
    getAdminDetail,
    deleteAdmin,
    updateAdmin
};
