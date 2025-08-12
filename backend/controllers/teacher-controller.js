const bcrypt = require('bcrypt');
const Teacher = require('../models/teacherSchema.js');
const Subject = require('../models/subjectSchema.js');

const teacherRegister = async (req, res) => {
    try {
        const { name, email, password, role, school, teachSubject, teachSclass } = req.body;

        const existingTeacherByEmail = await Teacher.findOne({ email }).lean();
        if (existingTeacherByEmail) {
            return res.send({ message: 'Email already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPass = await bcrypt.hash(password, salt);

        const teacher = new Teacher({
            name,
            email,
            password: hashedPass,
            role,
            school,
            teachSubject,
            teachSclass
        });

        let result = await teacher.save();

        if (teachSubject) {
            await Subject.findByIdAndUpdate(teachSubject, { teacher: teacher._id });
        }

        result = result.toObject();
        delete result.password;
        res.send(result);
    } catch (err) {
        res.status(500).json(err);
    }
};

const teacherLogIn = async (req, res) => {
    try {
        let teacher = await Teacher.findOne({ email: req.body.email })
            .populate("teachSubject", "subName sessions")
            .populate("school", "schoolName")
            .populate("teachSclass", "sclassName");

        if (!teacher) {
            return res.send({ message: "Teacher not found" });
        }

        const validated = await bcrypt.compare(req.body.password, teacher.password);
        if (!validated) {
            return res.send({ message: "Invalid password" });
        }

        teacher = teacher.toObject();
        delete teacher.password;
        res.send(teacher);
    } catch (err) {
        res.status(500).json(err);
    }
};

const getTeachers = async (req, res) => {
    try {
        let teachers = await Teacher.find({ school: req.params.id })
            .populate("teachSubject", "subName")
            .populate("teachSclass", "sclassName")
            .lean();

        if (teachers.length === 0) {
            return res.send({ message: "No teachers found" });
        }

        teachers = teachers.map(t => {
            delete t.password;
            return t;
        });

        res.send(teachers);
    } catch (err) {
        res.status(500).json(err);
    }
};

const getTeacherDetail = async (req, res) => {
    try {
        let teacher = await Teacher.findById(req.params.id)
            .populate("teachSubject", "subName sessions")
            .populate("school", "schoolName")
            .populate("teachSclass", "sclassName")
            .lean();

        if (!teacher) {
            return res.send({ message: "No teacher found" });
        }

        delete teacher.password;
        res.send(teacher);
    } catch (err) {
        res.status(500).json(err);
    }
};

const updateTeacherSubject = async (req, res) => {
    try {
        const { teacherId, teachSubject } = req.body;

        const updatedTeacher = await Teacher.findByIdAndUpdate(
            teacherId,
            { teachSubject },
            { new: true }
        );

        if (teachSubject) {
            await Subject.findByIdAndUpdate(teachSubject, { teacher: updatedTeacher._id });
        }

        res.send(updatedTeacher);
    } catch (error) {
        res.status(500).json(error);
    }
};

const deleteTeacher = async (req, res) => {
    try {
        const deletedTeacher = await Teacher.findByIdAndDelete(req.params.id);
        if (!deletedTeacher) {
            return res.send({ message: "Teacher not found" });
        }

        await Subject.updateOne(
            { teacher: deletedTeacher._id },
            { $unset: { teacher: "" } }
        );

        res.send(deletedTeacher);
    } catch (error) {
        res.status(500).json(error);
    }
};

const deleteTeachers = async (req, res) => {
    try {
        const teachersToDelete = await Teacher.find({ school: req.params.id }).lean();
        if (teachersToDelete.length === 0) {
            return res.send({ message: "No teachers found to delete" });
        }

        await Subject.updateMany(
            { teacher: { $in: teachersToDelete.map(t => t._id) } },
            { $unset: { teacher: "" } }
        );

        const deletionResult = await Teacher.deleteMany({ school: req.params.id });
        res.send(deletionResult);
    } catch (error) {
        res.status(500).json(error);
    }
};

const deleteTeachersByClass = async (req, res) => {
    try {
        const teachersToDelete = await Teacher.find({ teachSclass: req.params.id }).lean();
        if (teachersToDelete.length === 0) {
            return res.send({ message: "No teachers found to delete" });
        }

        await Subject.updateMany(
            { teacher: { $in: teachersToDelete.map(t => t._id) } },
            { $unset: { teacher: "" } }
        );

        const deletionResult = await Teacher.deleteMany({ teachSclass: req.params.id });
        res.send(deletionResult);
    } catch (error) {
        res.status(500).json(error);
    }
};

const teacherAttendance = async (req, res) => {
    try {
        const { status, date } = req.body;
        const teacher = await Teacher.findById(req.params.id);

        if (!teacher) {
            return res.send({ message: 'Teacher not found' });
        }

        const existingAttendance = teacher.attendance.find(
            (a) => a.date.toDateString() === new Date(date).toDateString()
        );

        if (existingAttendance) {
            existingAttendance.status = status;
        } else {
            teacher.attendance.push({ date, status });
        }

        const result = await teacher.save();
        res.send(result);
    } catch (error) {
        res.status(500).json(error);
    }
};

module.exports = {
    teacherRegister,
    teacherLogIn,
    getTeachers,
    getTeacherDetail,
    updateTeacherSubject,
    deleteTeacher,
    deleteTeachers,
    deleteTeachersByClass,
    teacherAttendance
};
