require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { ROLES } = require('../config/constants');

const User = require('../models/User');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Mentor = require('../models/Mentor');
const Attendance = require('../models/Attendance');
const Timetable = require('../models/Timetable');
const Fee = require('../models/Fee');
const Result = require('../models/Result');
const Activity = require('../models/Activity');
const Announcement = require('../models/Announcement');
const LeaveRequest = require('../models/LeaveRequest');

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD || 'Demo@1234';

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data for a clean repeatable seed
    await Promise.all([
      User.deleteMany({}),
      Student.deleteMany({}),
      Faculty.deleteMany({}),
      Mentor.deleteMany({}),
      Attendance.deleteMany({}),
      Timetable.deleteMany({}),
      Fee.deleteMany({}),
      Result.deleteMany({}),
      Activity.deleteMany({}),
      Announcement.deleteMany({}),
      LeaveRequest.deleteMany({}),
    ]);

    console.log('Cleared existing collections.');

    // 1. Create Admin User
    const adminUser = await User.create({
      email: 'admin@student360.edu',
      password: DEMO_PASSWORD,
      role: ROLES.ADMIN,
    });

    // 2. Create Faculty Users & Profiles
    const facultyUser1 = await User.create({
      email: 'rajesh.kumar@student360.edu',
      password: DEMO_PASSWORD,
      role: ROLES.FACULTY,
    });
    const facultyUser2 = await User.create({
      email: 'anita.rao@student360.edu',
      password: DEMO_PASSWORD,
      role: ROLES.FACULTY,
    });

    const faculty1 = await Faculty.create({
      user: facultyUser1._id,
      fullName: 'Dr. Rajesh Kumar',
      employeeId: 'FAC101',
      email: facultyUser1.email,
      phone: '9845011122',
      department: 'CSE',
      designation: 'Associate Professor',
      subjects: ['CS501 - Database Management Systems', 'CS502 - Operating Systems'],
      profilePhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rajesh',
    });

    const faculty2 = await Faculty.create({
      user: facultyUser2._id,
      fullName: 'Prof. Anita Rao',
      employeeId: 'FAC102',
      email: facultyUser2.email,
      phone: '9845033344',
      department: 'CSE',
      designation: 'Assistant Professor',
      subjects: ['CS503 - Computer Networks', 'CS504 - Software Engineering'],
      profilePhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Anita',
    });

    // 3. Create Mentor Profile
    const mentor1 = await Mentor.create({
      faculty: faculty1._id,
      department: 'CSE',
      designation: 'Senior Faculty Mentor',
      officeHours: 'Mon - Fri, 3:00 PM - 5:00 PM',
      announcements: [
        {
          title: 'Mid-Semester Review Meeting',
          message: 'All mentees must meet me in Room 304 on Friday at 3:30 PM with their internal assessment logs.',
        },
        {
          title: 'Hackathon Team Registration',
          message: 'Submit your Smart India Hackathon team abstracts by next Wednesday.',
        },
      ],
    });

    // 4. Create Student Users & Profiles
    const studentUsers = await User.create([
      { email: 'meera.sharma@student360.edu', usn: '1CS23CS001', password: DEMO_PASSWORD, role: ROLES.STUDENT },
      { email: 'aarav.patel@student360.edu', usn: '1CS23CS002', password: DEMO_PASSWORD, role: ROLES.STUDENT },
      { email: 'diya.nair@student360.edu', usn: '1CS23CS003', password: DEMO_PASSWORD, role: ROLES.STUDENT },
    ]);

    const students = await Student.create([
      {
        user: studentUsers[0]._id,
        fullName: 'Meera Sharma',
        usn: '1CS23CS001',
        email: 'meera.sharma@student360.edu',
        phone: '9876543210',
        dob: new Date('2004-05-14'),
        department: 'CSE',
        semester: 5,
        section: 'A',
        address: '42 MG Road, Bengaluru, Karnataka',
        academicYear: '2025-2026',
        profilePhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Meera',
        mentor: mentor1._id,
        documents: [
          { title: 'Semester 4 Marks Card', fileUrl: 'https://example.com/docs/meera-sem4.pdf' },
          { title: 'AWS Cloud Practitioner Certificate', fileUrl: 'https://example.com/docs/meera-aws.pdf' },
        ],
      },
      {
        user: studentUsers[1]._id,
        fullName: 'Aarav Patel',
        usn: '1CS23CS002',
        email: 'aarav.patel@student360.edu',
        phone: '9876543211',
        dob: new Date('2004-08-22'),
        department: 'CSE',
        semester: 5,
        section: 'A',
        address: '18 Indiranagar, Bengaluru, Karnataka',
        academicYear: '2025-2026',
        profilePhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Aarav',
        mentor: mentor1._id,
        documents: [
          { title: 'Semester 4 Marks Card', fileUrl: 'https://example.com/docs/aarav-sem4.pdf' },
        ],
      },
      {
        user: studentUsers[2]._id,
        fullName: 'Diya Nair',
        usn: '1CS23CS003',
        email: 'diya.nair@student360.edu',
        phone: '9876543212',
        dob: new Date('2004-11-03'),
        department: 'CSE',
        semester: 5,
        section: 'B',
        address: '7 Koramangala, Bengaluru, Karnataka',
        academicYear: '2025-2026',
        profilePhoto: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Diya',
        mentor: mentor1._id,
      },
    ]);

    mentor1.assignedStudents = students.map((s) => s._id);
    await mentor1.save();

    // 5. Attendance Records (Meera ~87.5%, Aarav ~62.5% -> triggers low attendance warning)
    const attendanceDocs = [];
    const subjects = [
      { code: 'CS501', name: 'Database Management Systems', fac: faculty1._id },
      { code: 'CS502', name: 'Operating Systems', fac: faculty1._id },
      { code: 'CS503', name: 'Computer Networks', fac: faculty2._id },
      { code: 'CS504', name: 'Software Engineering', fac: faculty2._id },
    ];

    for (let dayOffset = 1; dayOffset <= 8; dayOffset += 1) {
      const date = new Date(2026, 10, dayOffset); // Nov 2026
      subjects.forEach((sub, idx) => {
        // Meera: misses 1 out of 8 in CS503 -> ~87.5%
        attendanceDocs.push({
          student: students[0]._id,
          subjectCode: sub.code,
          subjectName: sub.name,
          date,
          status: dayOffset === 3 && idx === 2 ? 'absent' : 'present',
          semester: 5,
          section: 'A',
          markedBy: sub.fac,
        });
        // Aarav: absent on days 2, 4, 6 -> 62.5% (below 75% threshold)
        attendanceDocs.push({
          student: students[1]._id,
          subjectCode: sub.code,
          subjectName: sub.name,
          date,
          status: [2, 4, 6].includes(dayOffset) ? 'absent' : 'present',
          semester: 5,
          section: 'A',
          markedBy: sub.fac,
        });
        // Diya: 100%
        attendanceDocs.push({
          student: students[2]._id,
          subjectCode: sub.code,
          subjectName: sub.name,
          date,
          status: 'present',
          semester: 5,
          section: 'B',
          markedBy: sub.fac,
        });
      });
    }
    await Attendance.insertMany(attendanceDocs);

    // 6. Timetable Entries
    await Timetable.insertMany([
      { department: 'CSE', semester: 5, section: 'A', dayOfWeek: 'Monday', subjectCode: 'CS501', subjectName: 'Database Management Systems', faculty: faculty1._id, classroom: 'LH-301', startTime: '09:00 AM', endTime: '10:00 AM' },
      { department: 'CSE', semester: 5, section: 'A', dayOfWeek: 'Monday', subjectCode: 'CS503', subjectName: 'Computer Networks', faculty: faculty2._id, classroom: 'LH-301', startTime: '10:15 AM', endTime: '11:15 AM' },
      { department: 'CSE', semester: 5, section: 'A', dayOfWeek: 'Tuesday', subjectCode: 'CS502', subjectName: 'Operating Systems', faculty: faculty1._id, classroom: 'LH-302', startTime: '09:00 AM', endTime: '10:00 AM' },
      { department: 'CSE', semester: 5, section: 'A', dayOfWeek: 'Tuesday', subjectCode: 'CS504', subjectName: 'Software Engineering', faculty: faculty2._id, classroom: 'LH-302', startTime: '11:30 AM', endTime: '12:30 PM' },
      { department: 'CSE', semester: 5, section: 'A', dayOfWeek: 'Wednesday', subjectCode: 'CS501', subjectName: 'Database Management Systems', faculty: faculty1._id, classroom: 'LAB-2', startTime: '02:00 PM', endTime: '04:00 PM' },
      { department: 'CSE', semester: 5, section: 'A', dayOfWeek: 'Thursday', subjectCode: 'CS503', subjectName: 'Computer Networks', faculty: faculty2._id, classroom: 'LH-301', startTime: '09:00 AM', endTime: '10:00 AM' },
      { department: 'CSE', semester: 5, section: 'A', dayOfWeek: 'Friday', subjectCode: 'CS504', subjectName: 'Software Engineering', faculty: faculty2._id, classroom: 'LH-305', startTime: '10:15 AM', endTime: '11:15 AM' },
    ]);

    // 7. Fee Records
    await Fee.create([
      {
        student: students[0]._id,
        academicYear: '2025-2026',
        semester: 5,
        totalFee: 95000,
        paidFee: 70000,
        dueDate: new Date('2026-12-30'),
        paymentHistory: [
          { amount: 50000, paymentDate: new Date('2026-08-10'), method: 'NetBanking', transactionId: 'TXN900123', remarks: 'Tuition Installment 1' },
          { amount: 20000, paymentDate: new Date('2026-10-05'), method: 'UPI', transactionId: 'TXN900456', remarks: 'Lab & Library Fee' },
        ],
      },
      {
        student: students[1]._id,
        academicYear: '2025-2026',
        semester: 5,
        totalFee: 95000,
        paidFee: 95000,
        dueDate: new Date('2026-12-30'),
        paymentHistory: [
          { amount: 95000, paymentDate: new Date('2026-08-05'), method: 'NetBanking', transactionId: 'TXN900789', remarks: 'Full Semester Fee' },
        ],
      },
      {
        student: students[2]._id,
        academicYear: '2025-2026',
        semester: 5,
        totalFee: 95000,
        paidFee: 0,
        dueDate: new Date('2026-11-15'),
        paymentHistory: [],
      },
    ]);

    // 8. Results (Semesters 4 & 5 for Meera)
    await Result.create([
      {
        student: students[0]._id,
        semester: 4,
        academicYear: '2024-2025',
        subjects: [
          { subjectCode: 'CS401', subjectName: 'Analysis & Design of Algorithms', internalMarks: 46, assignmentMarks: 19, examMarks: 88, credits: 4, grade: 'S' },
          { subjectCode: 'CS402', subjectName: 'Microcontrollers', internalMarks: 42, assignmentMarks: 17, examMarks: 80, credits: 4, grade: 'A' },
          { subjectCode: 'CS403', subjectName: 'Discrete Mathematics', internalMarks: 44, assignmentMarks: 18, examMarks: 84, credits: 3, grade: 'A+' },
        ],
        sgpa: 9.1,
        cgpa: 8.95,
        updatedBy: faculty1._id,
      },
      {
        student: students[0]._id,
        semester: 5,
        academicYear: '2025-2026',
        subjects: [
          { subjectCode: 'CS501', subjectName: 'Database Management Systems', internalMarks: 47, assignmentMarks: 19, examMarks: 90, credits: 4, grade: 'S' },
          { subjectCode: 'CS502', subjectName: 'Operating Systems', internalMarks: 43, assignmentMarks: 18, examMarks: 82, credits: 4, grade: 'A' },
          { subjectCode: 'CS503', subjectName: 'Computer Networks', internalMarks: 45, assignmentMarks: 19, examMarks: 85, credits: 4, grade: 'A+' },
        ],
        sgpa: 9.25,
        cgpa: 9.05,
        updatedBy: faculty1._id,
      },
      {
        student: students[1]._id,
        semester: 5,
        academicYear: '2025-2026',
        subjects: [
          { subjectCode: 'CS501', subjectName: 'Database Management Systems', internalMarks: 36, assignmentMarks: 15, examMarks: 70, credits: 4, grade: 'B+' },
          { subjectCode: 'CS502', subjectName: 'Operating Systems', internalMarks: 34, assignmentMarks: 14, examMarks: 68, credits: 4, grade: 'B' },
        ],
        sgpa: 7.6,
        cgpa: 7.45,
        updatedBy: faculty1._id,
      },
    ]);

    // 9. Activities
    await Activity.insertMany([
      {
        student: students[0]._id,
        title: 'Smart India Hackathon Finalist',
        category: 'hackathon',
        organizer: 'Ministry of Education',
        date: new Date('2026-09-18'),
        description: 'Built an AI-assisted campus energy optimizer.',
        certificateUrl: 'https://example.com/certs/sih-2026.pdf',
        status: 'verified',
      },
      {
        student: students[0]._id,
        title: 'Full-Stack Web Development Internship',
        category: 'internship',
        organizer: 'TechNova Labs',
        date: new Date('2026-07-01'),
        description: '8-week summer internship building MERN dashboards.',
        status: 'completed',
      },
      {
        student: students[1]._id,
        title: 'Cloud Security Workshop',
        category: 'workshop',
        organizer: 'IEEE Student Branch',
        date: new Date('2026-10-12'),
        description: 'Hands-on IAM and container security.',
        status: 'completed',
      },
    ]);

    // 10. Announcements & Academic Calendar Events
    await Announcement.insertMany([
      {
        title: 'Semester 5 Internal Assessment II Schedule',
        message: 'IA-II examinations will be conducted from December 14 to December 18, 2026.',
        category: 'exam',
        targetRole: 'all',
        department: 'ALL',
        isPinned: true,
        eventDate: new Date('2026-12-14'),
        createdBy: adminUser._id,
      },
      {
        title: 'Annual Tech Fest – InnovateX 2026',
        message: 'Registrations are open for coding, robotics, and UI/UX design events.',
        category: 'event',
        targetRole: 'student',
        department: 'ALL',
        isPinned: false,
        eventDate: new Date('2026-12-22'),
        createdBy: adminUser._id,
      },
      {
        title: 'Winter Vacation & Even Semester Reopening',
        message: 'Classes for Even Semester will resume on January 18, 2027.',
        category: 'academic_calendar',
        targetRole: 'all',
        department: 'ALL',
        isPinned: false,
        eventDate: new Date('2027-01-18'),
        createdBy: adminUser._id,
      },
    ]);

    // 11. Leave Requests
    await LeaveRequest.insertMany([
      {
        student: students[0]._id,
        leaveType: 'academic',
        fromDate: new Date('2026-12-10'),
        toDate: new Date('2026-12-11'),
        reason: 'Attending inter-college hackathon finals.',
        status: 'pending',
      },
      {
        student: students[1]._id,
        leaveType: 'medical',
        fromDate: new Date('2026-11-04'),
        toDate: new Date('2026-11-05'),
        reason: 'Viral fever, medical certificate attached.',
        status: 'approved',
        remarks: 'Approved by mentor',
        reviewedBy: facultyUser1._id,
      },
    ]);

    console.log('Seed completed successfully!');
    console.log('--- Demo Login Credentials (password:', DEMO_PASSWORD, ') ---');
    console.log('Admin:   admin@student360.edu');
    console.log('Faculty: rajesh.kumar@student360.edu');
    console.log('Student: meera.sharma@student360.edu (or USN: 1CS23CS001)');
    console.log('Student: aarav.patel@student360.edu  (or USN: 1CS23CS002)');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
