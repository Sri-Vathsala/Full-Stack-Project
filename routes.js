const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// @route   GET /api/users
// @desc    Get all users (admin only)
// @access  Private/Admin
router.get('/', protect, authorize('admin'), async (req, res) => {
    try {
        const users = await User.find().select('-password');
        
        res.json({
            success: true,
            count: users.length,
            data: users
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

// @route   GET /api/users/:id
// @desc    Get user by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        // Check if user is requesting their own data or is admin
        if (req.params.id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this user'
            });
        }

        const user = await User.findById(req.params.id)
            .select('-password')
            .populate('enrolledCourses.course', 'title thumbnail price instructor')
            .populate('createdCourses', 'title thumbnail price status')
            .populate('certificates');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            data: user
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

// @route   PUT /api/users/:id
// @desc    Update user
// @access  Private
router.put('/:id', [
    protect,
    body('name').optional().isLength({ min: 2 }),
    body('email').optional().isEmail(),
    body('phoneNumber').optional().matches(/^[6-9]\d{9}$/).withMessage('Invalid Indian phone number')
], async (req, res) => {
    try {
        // Check if user is updating their own data or is admin
        if (req.params.id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this user'
            });
        }

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const { name, email, phoneNumber, bio, profilePicture, skills } = req.body;

        if (name) user.name = name;
        if (email) user.email = email;
        if (phoneNumber) user.phoneNumber = phoneNumber;
        if (bio) user.bio = bio;
        if (profilePicture) user.profilePicture = profilePicture;
        if (skills) user.skills = skills;

        await user.save();

        res.json({
            success: true,
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                bio: user.bio,
                phoneNumber: user.phoneNumber,
                profilePicture: user.profilePicture,
                skills: user.skills,
                streak: user.streak,
                longestStreak: user.longestStreak
            },
            message: 'Profile updated successfully'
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

// @route   DELETE /api/users/:id
// @desc    Delete user (admin only)
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Don't allow admin to delete themselves
        if (user.id === req.user.id) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete your own account'
            });
        }

        await user.deleteOne();

        res.json({
            success: true,
            message: 'User deleted successfully'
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

// @route   GET /api/users/:id/progress
// @desc    Get user's learning progress
// @access  Private
router.get('/:id/progress', protect, async (req, res) => {
    try {
        // Check authorization
        if (req.params.id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this user\'s progress'
            });
        }

        const user = await User.findById(req.params.id)
            .populate('enrolledCourses.course', 'title thumbnail totalLectures')
            .select('enrolledCourses streak longestStreak totalLearningTime');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Calculate overall progress
        const totalProgress = user.enrolledCourses.reduce((sum, course) => sum + course.progress, 0);
        const averageProgress = user.enrolledCourses.length > 0 
            ? totalProgress / user.enrolledCourses.length 
            : 0;

        res.json({
            success: true,
            data: {
                enrolledCourses: user.enrolledCourses,
                streak: user.streak,
                longestStreak: user.longestStreak,
                totalLearningTime: user.totalLearningTime,
                averageProgress: Math.round(averageProgress),
                totalCourses: user.enrolledCourses.length,
                completedCourses: user.enrolledCourses.filter(c => c.completed).length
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

module.exports = router;