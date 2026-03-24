const express = require('express');
const router = express.Router();
const Certificate = require('../models/Certificate');
const Course = require('../models/Course');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/certificates
// @desc    Get user's certificates
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const certificates = await Certificate.find({ user: req.user.id })
            .populate('course', 'title thumbnail')
            .populate('instructor', 'name')
            .sort('-issueDate');

        res.json({
            success: true,
            data: certificates
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/certificates/:id
// @desc    Get single certificate
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const certificate = await Certificate.findById(req.params.id)
            .populate('user', 'name email')
            .populate('course', 'title description')
            .populate('instructor', 'name');

        if (!certificate) {
            return res.status(404).json({
                success: false,
                message: 'Certificate not found'
            });
        }

        // Check if user owns this certificate
        if (certificate.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this certificate'
            });
        }

        res.json({
            success: true,
            data: certificate
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   POST /api/certificates/generate
// @desc    Generate certificate for completed course
// @access  Private
router.post('/generate', protect, async (req, res) => {
    try {
        const { courseId } = req.body;

        const course = await Course.findById(courseId).populate('instructor', 'name');
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        const user = await User.findById(req.user.id);
        
        // Check if user is enrolled and completed the course
        const enrollment = user.enrolledCourses.find(
            e => e.course.toString() === courseId && e.completed
        );

        if (!enrollment) {
            return res.status(400).json({
                success: false,
                message: 'You must complete the course to get a certificate'
            });
        }

        // Check if certificate already exists
        const existingCert = await Certificate.findOne({
            user: req.user.id,
            course: courseId
        });

        if (existingCert) {
            return res.status(400).json({
                success: false,
                message: 'Certificate already generated for this course',
                data: existingCert
            });
        }

        // Calculate grade based on progress and quiz scores
        const grade = calculateGrade(enrollment.progress, user);
        
        // Create certificate
        const certificate = new Certificate({
            user: req.user.id,
            course: courseId,
            instructor: course.instructor._id,
            completionDate: enrollment.completedAt || new Date(),
            grade: grade.grade,
            percentage: grade.percentage,
            duration: enrollment.totalTimeSpent || 0
        });

        certificate.formatMetadata(user, course, course.instructor);
        await certificate.save();

        // Update user's certificates list
        await User.findByIdAndUpdate(req.user.id, {
            $push: { certificates: certificate._id },
            $set: { 'enrolledCourses.$.certificateIssued': true }
        });

        res.json({
            success: true,
            data: certificate,
            message: 'Certificate generated successfully'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// @route   GET /api/certificates/verify/:certificateId
// @desc    Verify certificate by ID
// @access  Public
router.get('/verify/:certificateId', async (req, res) => {
    try {
        const certificate = await Certificate.findOne({ 
            certificateId: req.params.certificateId 
        })
        .populate('user', 'name')
        .populate('course', 'title')
        .populate('instructor', 'name');

        if (!certificate) {
            return res.status(404).json({
                success: false,
                message: 'Certificate not found or invalid'
            });
        }

        res.json({
            success: true,
            data: {
                certificateId: certificate.certificateId,
                userName: certificate.user.name,
                courseName: certificate.course.title,
                instructorName: certificate.instructor.name,
                issueDate: certificate.issueDate,
                grade: certificate.grade,
                percentage: certificate.percentage,
                verified: true
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

// Helper function to calculate grade
function calculateGrade(progress, user) {
    let percentage = progress;
    
    // If there are quiz scores, average them
    if (user.quizScores && user.quizScores.length > 0) {
        const avgQuizScore = user.quizScores.reduce((sum, q) => sum + q.percentage, 0) / user.quizScores.length;
        percentage = (percentage + avgQuizScore) / 2;
    }
    
    let grade = 'F';
    if (percentage >= 90) grade = 'A+';
    else if (percentage >= 80) grade = 'A';
    else if (percentage >= 70) grade = 'B+';
    else if (percentage >= 60) grade = 'B';
    else if (percentage >= 50) grade = 'C+';
    else if (percentage >= 40) grade = 'C';
    else if (percentage >= 30) grade = 'D';
    
    return { grade, percentage };
}

module.exports = router;