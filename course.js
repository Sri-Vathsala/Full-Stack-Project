const mongoose = require('mongoose');

const lectureSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Lecture title is required']
    },
    description: String,
    videoUrl: String,
    duration: {
        type: Number, // in minutes
        required: true,
        min: 1
    },
    order: {
        type: Number,
        required: true
    },
    isPreview: {
        type: Boolean,
        default: false
    },
    resources: [{
        title: String,
        fileUrl: String,
        type: {
            type: String,
            enum: ['pdf', 'ppt', 'doc', 'zip', 'video', 'other']
        }
    }],
    completedBy: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }]
});

const sectionSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Section title is required']
    },
    description: String,
    order: {
        type: Number,
        required: true
    },
    lectures: [lectureSchema]
});

const courseSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please provide a course title'],
        trim: true,
        maxlength: [100, 'Title cannot exceed 100 characters']
    },
    subtitle: {
        type: String,
        maxlength: [200, 'Subtitle cannot exceed 200 characters']
    },
    description: {
        type: String,
        required: [true, 'Please provide a course description'],
        maxlength: [5000, 'Description cannot exceed 5000 characters']
    },
    price: {
        type: Number,
        required: [true, 'Please provide a course price'],
        min: [0, 'Price cannot be negative']
    },
    mrp: {
        type: Number,
        min: [0, 'MRP cannot be negative']
    },
    discount: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    instructor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    category: {
        type: String,
        required: [true, 'Please select a category'],
        enum: [
            'Programming',
            'Web Development',
            'Mobile Development',
            'Data Science',
            'Artificial Intelligence',
            'Machine Learning',
            'Cloud Computing',
            'Cyber Security',
            'Digital Marketing',
            'Graphic Design',
            'UI/UX Design',
            'Business',
            'Finance',
            'Photography',
            'Music',
            'Health & Fitness',
            'Language Learning',
            'Personal Development',
            'Other'
        ]
    },
    level: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced', 'All Levels'],
        default: 'Beginner'
    },
    language: {
        type: String,
        default: 'English',
        enum: ['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Bengali', 'Gujarati', 'Marathi']
    },
    thumbnail: {
        type: String,
        default: 'https://via.placeholder.com/300x200'
    },
    previewVideo: String,
    curriculum: [sectionSchema],
    requirements: [String],
    whatYouWillLearn: [String],
    targetAudience: [String],
    totalDuration: {
        type: Number,
        default: 0
    },
    totalLectures: {
        type: Number,
        default: 0
    },
    enrolledStudents: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    totalEnrollments: {
        type: Number,
        default: 0
    },
    ratings: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        rating: {
            type: Number,
            min: 1,
            max: 5
        },
        review: String,
        date: {
            type: Date,
            default: Date.now
        }
    }],
    averageRating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    totalRatings: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ['draft', 'published', 'archived'],
        default: 'draft'
    },
    publishedAt: Date,
    featured: {
        type: Boolean,
        default: false
    },
    tags: [String],
    passingCriteria: {
        type: Number,
        min: 0,
        max: 100,
        default: 60
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Calculate average rating
courseSchema.methods.calculateAverageRating = function() {
    if (this.ratings.length === 0) {
        this.averageRating = 0;
        this.totalRatings = 0;
    } else {
        const sum = this.ratings.reduce((acc, item) => acc + item.rating, 0);
        this.averageRating = Number((sum / this.ratings.length).toFixed(1));
        this.totalRatings = this.ratings.length;
    }
    return this.averageRating;
};

// Calculate total duration and lectures
courseSchema.methods.calculateStats = function() {
    let totalDuration = 0;
    let totalLectures = 0;
    
    this.curriculum.forEach(section => {
        section.lectures.forEach(lecture => {
            totalDuration += lecture.duration || 0;
            totalLectures++;
        });
    });
    
    this.totalDuration = totalDuration;
    this.totalLectures = totalLectures;
};

// Get discounted price
courseSchema.virtual('discountedPrice').get(function() {
    if (this.discount > 0) {
        return this.price - (this.price * this.discount / 100);
    }
    return this.price;
});

// Format price in Indian Rupees
courseSchema.virtual('formattedPrice').get(function() {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(this.price);
});

// Pre-save middleware
courseSchema.pre('save', function(next) {
    this.calculateStats();
    next();
});

// Index for search
courseSchema.index({ 
    title: 'text', 
    description: 'text', 
    tags: 'text',
    category: 'text'
});

module.exports = mongoose.model('Course', courseSchema);