const router = require('express').Router();

// Controllers
const { adminRegister, adminLogIn, getAdminDetail } = require('../controllers/admin-controller.js');

const {
    sclassCreate, sclassList, deleteSclass, deleteSclasses, getSclassDetail, getSclassStudents
} = require('../controllers/class-controller.js');

const { complainCreate, complainList } = require('../controllers/complain-controller.js');

const {
    noticeCreate, noticeList, deleteNotices, deleteNotice, updateNotice
} = require('../controllers/notice-controller.js');

const {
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
    removeStudentAttendance
} = require('../controllers/student_controller.js');

const {
    subjectCreate,
    classSubjects,
    deleteSubjectsByClass,
    getSubjectDetail,
    deleteSubject,
    freeSubjectList,
    allSubjects,
    deleteSubjects
} = require('../controllers/subject-controller.js');

const {
    teacherRegister,
    teacherLogIn,
    getTeachers,
    getTeacherDetail,
    deleteTeachers,
    deleteTeachersByClass,
    deleteTeacher,
    updateTeacherSubject,
    teacherAttendance
} = require('../controllers/teacher-controller.js');


// ================= Admin Routes =================
router.post('/admin/register', adminRegister);
router.post('/admin/login', adminLogIn);
router.get('/admin/:id', getAdminDetail);
// router.delete('/admin/:id', deleteAdmin);
// router.put('/admin/:id', updateAdmin);


// ================= Student Routes =================
router.post('/students/register', studentRegister);
router.post('/students/login', studentLogIn);

router.get('/students/school/:id', getStudents);
router.get('/students/:id', getStudentDetail);

router.delete('/students/school/:id', deleteStudents);
router.delete('/students/class/:id', deleteStudentsByClass);
router.delete('/students/:id', deleteStudent);

router.put('/students/:id', updateStudent);
router.put('/students/:id/exam-result', updateExamResult);

router.put('/students/:id/attendance', studentAttendance);

router.put('/students/attendance/clear-subject/:id', clearAllStudentsAttendanceBySubject);
router.put('/students/attendance/clear-all/:id', clearAllStudentsAttendance);

router.put('/students/:id/remove-attendance-subject', removeStudentAttendanceBySubject);
router.put('/students/:id/remove-attendance', removeStudentAttendance);


// ================= Teacher Routes =================
router.post('/teachers/register', teacherRegister);
router.post('/teachers/login', teacherLogIn);

router.get('/teachers/school/:id', getTeachers);
router.get('/teachers/:id', getTeacherDetail);

router.delete('/teachers/school/:id', deleteTeachers);
router.delete('/teachers/class/:id', deleteTeachersByClass);
router.delete('/teachers/:id', deleteTeacher);

router.put('/teachers/subject', updateTeacherSubject);
router.post('/teachers/:id/attendance', teacherAttendance);


// ================= Notice Routes =================
router.post('/notices', noticeCreate);
router.get('/notices/school/:id', noticeList);

router.delete('/notices/school/:id', deleteNotices);
router.delete('/notices/:id', deleteNotice);

router.put('/notices/:id', updateNotice);


// ================= Complain Routes =================
router.post('/complains', complainCreate);
router.get('/complains/school/:id', complainList);


// ================= Class Routes =================
router.post('/classes', sclassCreate);
router.get('/classes/school/:id', sclassList);
router.get('/classes/:id', getSclassDetail);
router.get('/classes/:id/students', getSclassStudents);

router.delete('/classes/school/:id', deleteSclasses);
router.delete('/classes/:id', deleteSclass);


// ================= Subject Routes =================
router.post('/subjects', subjectCreate);

router.get('/subjects/school/:id', allSubjects);
router.get('/subjects/class/:id', classSubjects);
router.get('/subjects/class/:id/free', freeSubjectList);
router.get('/subjects/:id', getSubjectDetail);

router.delete('/subjects/:id', deleteSubject);
router.delete('/subjects/school/:id', deleteSubjects);
router.delete('/subjects/class/:id', deleteSubjectsByClass);


module.exports = router;
