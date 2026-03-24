const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');
const Course = require('../models/Course');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// @route   GET /api/assignments
// @desc    Get assignments for a course
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { courseId } = req.query;
        
        let query = {};
        if (courseId) {
            query.course = courseId;
        }

        const assignments = await Assignment.find(query)
            .populate('course', 'title')
            .populate('createdBy', 'name')
            .sort('order');

        res.json({
            success: true,
            data: assignments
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

// @route   GET /api/assignments/:id
// @desc    Get single assignment
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id)
            .populate('course', 'title instructor')
            .populate('createdBy', 'name')
            .populate('submissions.student', 'name email');

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found'
            });
        }

        // Check if user has access
        const isEnrolled = await Course.findOne({
            _id: assignment.course,
            enrolledStudents: req.user.id
        });

        if (req.user.role !== 'admin' && 
            req.user.id !== assignment.createdBy.toString() && 
            !isEnrolled) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this assignment'
            });
        }

        res.json({
            success: true,
            data: assignment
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

// @route   POST /api/assignments
// @desc    Create an assignment
// @access  Private (Instructors only)
router.post('/', [
    protect,
    authorize('instructor', 'admin'),
    body('title').notEmpty().withMessage('Title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('course').notEmpty().withMessage('Course ID is required'),
    body('type').isIn(['quiz', 'coding', 'project', 'written', 'multiple-choice']),
    body('questions').isArray().withMessage('Questions must be an array')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const course = await Course.findById(req.body.course);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check if user is the course instructor
        if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to create assignments for this course'
            });
        }

        req.body.createdBy = req.user.id;
        
        const assignment = await Assignment.create(req.body);

        res.status(201).json({
            success: true,
            data: assignment,
            message: 'Assignment created successfully'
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

// @route   POST /api/assignments/:id/submit
// @desc    Submit an assignment
// @access  Private
router.post('/:id/submit', [
    protect,
    body('answers').isArray().withMessage('Answers must be an array')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const assignment = await Assignment.findById(req.params.id);
        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found'
            });
        }

        // Check if already submitted
        const existingSubmission = assignment.submissions.find(
            s => s.student.toString() === req.user.id
        );

        if (existingSubmission && existingSubmission.status !== 'graded') {
            return res.status(400).json({
                success: false,
                message: 'You have already submitted this assignment'
            });
        }

        // Auto-grade if multiple choice or quiz
        let result;
        if (assignment.type === 'quiz' || assignment.type === 'multiple-choice') {
            result = assignment.autoGrade(req.body);
        } else {
            result = {
                totalScore: null,
                percentage: null,
                passed: false,
                gradedAnswers: req.body.answers.map(a => ({ ...a, score: null, feedback: 'Pending review' }))
            };
        }

        const submission = {
            student: req.user.id,
            answers: result.gradedAnswers,
            totalScore: result.totalScore,
            percentage: result.percentage,
            passed: result.passed,
            status: result.totalScore !== null ? 'graded' : 'submitted',
            submittedAt: new Date(),
            timeTaken: req.body.timeTaken
        };

        assignment.submissions.push(submission);
        assignment.updateStats();
        await assignment.save();

        // Update user's assignment record
        await User.findByIdAndUpdate(req.user.id, {
            $push: {
                assignments: {
                    assignment: assignment._id,
                    submitted: true,
                    submittedAt: new Date(),
                    grade: result.percentage
                }
            }
        });

        res.json({
            success: true,
            data: {
                submissionId: submission._id,
                totalScore: result.totalScore,
                percentage: result.percentage,
                passed: result.passed,
                feedback: result.feedback
            },
            message: result.totalScore !== null ? 'Assignment graded automatically' : 'Assignment submitted for review'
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

// @route   PUT /api/assignments/:id/grade/:submissionId
// @desc    Grade an assignment submission
// @access  Private (Instructors only)
router.put('/:id/grade/:submissionId', [
    protect,
    authorize('instructor', 'admin'),
    body('score').isNumeric().withMessage('Score is required'),
    body('feedback').optional()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const assignment = await Assignment.findById(req.params.id);
        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Assignment not found'
            });
        }

        const submission = assignment.submissions.id(req.params.submissionId);
        if (!submission) {
            return res.status(404).json({
                success: false,
                message: 'Submission not found'
            });
        }

        submission.totalScore = req.body.score;
        submission.percentage = (submission.totalScore / assignment.totalPoints) * 100;
        submission.passed = submission.percentage >= assignment.passingScore;
        submission.status = 'graded';
        submission.gradedBy = req.user.id;
        submission.gradedAt = new Date();
        submission.feedback = req.body.feedback;

        assignment.updateStats();
        await assignment.save();

        // Update user's assignment record
        await User.findOneAndUpdate(
            {
                _id: submission.student,
                'assignments.assignment': assignment._id
            },
            {
                $set: {
                    'assignments.$.grade': submission.percentage,
                    'assignments.$.feedback': req.body.feedback
                }
            }
        );

        res.json({
            success: true,
            data: submission,
            message: 'Assignment graded successfully'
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

module.exports = router;