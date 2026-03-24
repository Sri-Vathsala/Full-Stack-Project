const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// @route   GET /api/courses
// @desc    Get all courses with filters
// @access  Public
router.get('/', async (req, res) => {
    try {
        const {
            category,
            level,
            language,
            search,
            sort = '-createdAt',
            page = 1,
            limit = 12,
            minPrice,
            maxPrice,
            rating,
            featured
        } = req.query;

        // Build query
        const query = { status: 'published' };

        if (category) {
            const categories = category.split(',');
            query.category = { $in: categories };
        }
        
        if (level) {
            const levels = level.split(',');
            query.level = { $in: levels };
        }
        
        if (language) {
            const languages = language.split(',');
            query.language = { $in: languages };
        }
        
        if (featured === 'true') {
            query.featured = true;
        }
        
        // Price filter (in rupees)
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = parseFloat(minPrice);
            if (maxPrice) query.price.$lte = parseFloat(maxPrice);
        }

        // Rating filter
        if (rating) {
            query.averageRating = { $gte: parseFloat(rating) };
        }
        
        // Search functionality
        if (search) {
            query.$text = { $search: search };
        }

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        // Execute query
        const courses = await Course.find(query)
            .populate('instructor', 'name email profilePicture')
            .sort(sort)
            .skip(skip)
            .limit(parseInt(limit));

        // Get total count
        const total = await Course.countDocuments(query);

        res.json({
            success: true,
            count: courses.length,
            total,
            page: parseInt(page),
            pages: Math.ceil(total / parseInt(limit)),
            data: courses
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

// @route   GET /api/courses/featured
// @desc    Get featured courses
// @access  Public
router.get('/featured', async (req, res) => {
    try {
        const courses = await Course.find({ 
            status: 'published',
            featured: true 
        })
        .populate('instructor', 'name profilePicture')
        .limit(6)
        .sort('-averageRating');

        res.json({
            success: true,
            data: courses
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

// @route   GET /api/courses/:id
// @desc    Get single course
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const course = await Course.findById(req.params.id)
            .populate('instructor', 'name email profilePicture bio skills')
            .populate('ratings.user', 'name profilePicture');

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Get related courses
        const relatedCourses = await Course.find({
            _id: { $ne: course._id },
            category: course.category,
            status: 'published'
        })
        .populate('instructor', 'name')
        .limit(4)
        .sort('-averageRating');

        res.json({
            success: true,
            data: course,
            related: relatedCourses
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

// @route   POST /api/courses
// @desc    Create a course
// @access  Private (Instructors only)
router.post('/', [
    protect,
    authorize('instructor', 'admin'),
    body('title').notEmpty().withMessage('Title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('price').isNumeric().withMessage('Price must be a number'),
    body('category').notEmpty().withMessage('Category is required')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        // Add instructor to request body
        req.body.instructor = req.user.id;

        const course = await Course.create(req.body);

        // Add course to instructor's createdCourses
        await User.findByIdAndUpdate(
            req.user.id,
            { $push: { createdCourses: course._id } }
        );

        res.status(201).json({
            success: true,
            data: course,
            message: 'Course created successfully'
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

// @route   PUT /api/courses/:id
// @desc    Update a course
// @access  Private (Instructor only)
router.put('/:id', protect, authorize('instructor', 'admin'), async (req, res) => {
    try {
        let course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check if user is course instructor or admin
        if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this course'
            });
        }

        course = await Course.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            data: course,
            message: 'Course updated successfully'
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

// @route   DELETE /api/courses/:id
// @desc    Delete a course
// @access  Private (Instructor only)
router.delete('/:id', protect, authorize('instructor', 'admin'), async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check if user is course instructor or admin
        if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this course'
            });
        }

        await course.deleteOne();

        // Remove course from instructor's createdCourses
        await User.findByIdAndUpdate(
            course.instructor,
            { $pull: { createdCourses: course._id } }
        );

        res.json({
            success: true,
            message: 'Course deleted successfully'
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

// @route   POST /api/courses/:id/enroll
// @desc    Enroll in a course
// @access  Private
router.post('/:id/enroll', protect, async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check if already enrolled
        const alreadyEnrolled = course.enrolledStudents.includes(req.user.id);
        if (alreadyEnrolled) {
            return res.status(400).json({
                success: false,
                message: 'Already enrolled in this course'
            });
        }

        // Add student to course
        course.enrolledStudents.push(req.user.id);
        course.totalEnrollments = course.enrolledStudents.length;
        await course.save();

        // Add course to user's enrolled courses with progress tracking
        await User.findByIdAndUpdate(
            req.user.id,
            { 
                $push: { 
                    enrolledCourses: {
                        course: course._id,
                        enrolledAt: new Date(),
                        progress: 0
                    }
                }
            }
        );

        res.json({
            success: true,
            message: 'Successfully enrolled in course',
            data: {
                courseId: course._id,
                courseTitle: course.title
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

// @route   POST /api/courses/:id/rate
// @desc    Rate a course
// @access  Private
router.post('/:id/rate', [
    protect,
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('review').optional().trim()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { rating, review } = req.body;

        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check if user is enrolled
        const isEnrolled = course.enrolledStudents.includes(req.user.id);
        if (!isEnrolled) {
            return res.status(403).json({
                success: false,
                message: 'You must be enrolled to rate this course'
            });
        }

        // Check if user already rated
        const existingRatingIndex = course.ratings.findIndex(
            r => r.user.toString() === req.user.id
        );

        if (existingRatingIndex > -1) {
            // Update existing rating
            course.ratings[existingRatingIndex].rating = rating;
            course.ratings[existingRatingIndex].review = review;
            course.ratings[existingRatingIndex].date = Date.now();
        } else {
            // Add new rating
            course.ratings.push({
                user: req.user.id,
                rating,
                review
            });
        }

        // Calculate average rating
        course.calculateAverageRating();
        await course.save();

        res.json({
            success: true,
            data: {
                averageRating: course.averageRating,
                totalRatings: course.totalRatings,
                ratings: course.ratings
            },
            message: 'Rating submitted successfully'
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