const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Course',
        required: true
    },
    completedLectures: [{
        lectureId: String,
        completedAt: {
            type: Date,
            default: Date.now
        },
        timeSpent: Number
    }],
    totalTimeSpent: {
        type: Number,
        default: 0
    },
    lastAccessed: {
        type: Date,
        default: Date.now
    },
    progressPercentage: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    completed: {
        type: Boolean,
        default: false
    },
    completedAt: Date,
    certificateIssued: {
        type: Boolean,
        default: false
    },
    notes: [{
        lectureId: String,
        content: String,
        timestamp: Number,
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    bookmarks: [{
        lectureId: String,
        timestamp: Number,
        note: String,
        createdAt: {
            type: Date,
            default: Date.now
        }
    }]
}, {
    timestamps: true
});

// Update progress percentage
progressSchema.methods.updateProgress = function(totalLectures) {
    this.progressPercentage = (this.completedLectures.length / totalLectures) * 100;
    if (this.progressPercentage >= 100) {
        this.completed = true;
        this.completedAt = new Date();
    }
    return this.progressPercentage;
};

module.exports = mongoose.model('Progress', progressSchema);