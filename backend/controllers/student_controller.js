const bcrypt = require('bcrypt');
const Student = require('../models/studentSchema.js');
const Subject = require('../models/subjectSchema.js');

// Register Student
const studentRegister = async (req, res) => {
    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPass = await bcrypt.hash(req.body.password, salt);

        const existingStudent = await Student.findOne({
            rollNum: req.body.rollNum,
            school: req.body.adminID,
            sclassName: req.body.sclassName,
        });

        if (existingStudent) {
            return res.status(400).send({ message: 'Roll Number already exists' });
        }

        const student = new Student({
            ...req.body,
            school: req.body.adminID,
            password: hashedPass
        });

        let result = await student.save();
        result.password = undefined;

        res.send(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Student Login
const studentLogIn = async (req, res) => {
    try {
        let student = await Student.findOne({
            rollNum: req.body.rollNum,
            name: req.body.studentName
        });

        if (!student) {
            return res.status(404).send({ message: "Student not found" });
        }

        const validated = await bcrypt.compare(req.body.password, student.password);
        if (!validated) {
            return res.status(401).send({ message: "Invalid password" });
        }

        student = await student.populate("school", "schoolName");
        student = await student.populate("sclassName", "sclassName");

        student.password = undefined;
        student.examResult = undefined;
        student.attendance = undefined;

        res.send(student);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get all students by school
const getStudents = async (req, res) => {
    try {
        let students = await Student.find({ school: req.params.id })
            .populate("sclassName", "sclassName");

        if (!students.length) {
            return res.send({ message: "No students found" });
        }

        students = students.map(student => ({
            ...student._doc,
            password: undefined
        }));

        res.send(students);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get single student
const getStudentDetail = async (req, res) => {
    try {
        let student = await Student.findById(req.params.id)
            .populate("school", "schoolName")
            .populate("sclassName", "sclassName")
            .populate("examResult.subName", "subName")
            .populate("attendance.subName", "subName sessions");

        if (!student) {
            return res.send({ message: "No student found" });
        }

        student.password = undefined;
        res.send(student);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Delete single student
const deleteStudent = async (req, res) => {
    try {
        const result = await Student.findByIdAndDelete(req.params.id);
        res.send(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Delete all students by school
const deleteStudents = async (req, res) => {
    try {
        const result = await Student.deleteMany({ school: req.params.id });
        if (!result.deletedCount) {
            return res.send({ message: "No students found to delete" });
        }
        res.send(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Delete students by class
const deleteStudentsByClass = async (req, res) => {
    try {
        const result = await Student.deleteMany({ sclassName: req.params.id });
        if (!result.deletedCount) {
            return res.send({ message: "No students found to delete" });
        }
        res.send(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Update student
const updateStudent = async (req, res) => {
    try {
        if (req.body.password) {
            const salt = await bcrypt.genSalt(10);
            req.body.password = await bcrypt.hash(req.body.password, salt);
        }

        let result = await Student.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true }
        );

        if (!result) {
            return res.status(404).send({ message: "Student not found" });
        }

        result.password = undefined;
        res.send(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Update exam result
const updateExamResult = async (req, res) => {
    const { subName, marksObtained } = req.body;

    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.send({ message: 'Student not found' });
        }

        const existingResult = student.examResult.find(
            (result) => result.subName.toString() === subName
        );

        if (existingResult) {
            existingResult.marksObtained = marksObtained;
        } else {
            student.examResult.push({ subName, marksObtained });
        }

        const result = await student.save();
        res.send(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Mark attendance
const studentAttendance = async (req, res) => {
    const { subName, status, date } = req.body;

    try {
        const student = await Student.findById(req.params.id);
        if (!student) {
            return res.send({ message: 'Student not found' });
        }

        const subject = await Subject.findById(subName);
        if (!subject) {
            return res.send({ message: 'Subject not found' });
        }

        const existingAttendance = student.attendance.find(
            (a) =>
                a.date.toDateString() === new Date(date).toDateString() &&
                a.subName.toString() === subName
        );

        if (existingAttendance) {
            existingAttendance.status = status;
        } else {
            const attendedSessions = student.attendance.filter(
                (a) => a.subName.toString() === subName
            ).length;

            if (attendedSessions >= subject.sessions) {
                return res.send({ message: 'Maximum attendance limit reached' });
            }

            student.attendance.push({ date, status, subName });
        }

        const result = await student.save();
        res.send(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Clear all students attendance by subject
const clearAllStudentsAttendanceBySubject = async (req, res) => {
    try {
        const result = await Student.updateMany(
            { 'attendance.subName': req.params.id },
            { $pull: { attendance: { subName: req.params.id } } }
        );
        res.send(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Clear all students attendance
const clearAllStudentsAttendance = async (req, res) => {
    try {
        const result = await Student.updateMany(
            { school: req.params.id },
            { $set: { attendance: [] } }
        );
        res.send(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Remove specific student's attendance by subject
const removeStudentAttendanceBySubject = async (req, res) => {
    try {
        const result = await Student.updateOne(
            { _id: req.params.id },
            { $pull: { attendance: { subName: req.body.subId } } }
        );
        res.send(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Remove all attendance for one student
const removeStudentAttendance = async (req, res) => {
    try {
        const result = await Student.updateOne(
            { _id: req.params.id },
            { $set: { attendance: [] } }
        );
        res.send(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    studentRegister,
    studentLogIn,
    getStudents,
    getStudentDetail,
    deleteStudents,
    deleteStudent,
    updateStudent,
    studentAttendance,
    deleteStudentsByClass,
    updateExamResult,
    clearAllStudentsAttendanceBySubject,
    clearAllStudentsAttendance,
    removeStudentAttendanceBySubject,
    removeStudentAttendance,
};
