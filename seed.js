const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });

// Import models
const User = require('../backend/models/User');
const Course = require('../backend/models/Course');
const Assignment = require('../backend/models/Assignment');

// Sample data
const sampleUsers = [
    {
        name: 'Admin User',
        email: 'admin@skillacademy.in',
        password: 'admin123',
        role: 'admin',
        phoneNumber: '9876543210',
        isEmailVerified: true,
        bio: 'Platform Administrator'
    },
    {
        name: 'Amit Sharma',
        email: 'amit.sharma@skillacademy.in',
        password: 'instructor123',
        role: 'instructor',
        phoneNumber: '9876543211',
        bio: 'Senior Software Engineer at Google with 10+ years of experience',
        isEmailVerified: true,
        skills: ['JavaScript', 'React', 'Node.js', 'Python']
    },
    {
        name: 'Priya Patel',
        email: 'priya.patel@skillacademy.in',
        password: 'instructor123',
        role: 'instructor',
        phoneNumber: '9876543212',
        bio: 'Data Scientist at Microsoft, passionate about teaching AI/ML',
        isEmailVerified: true,
        skills: ['Python', 'Machine Learning', 'Data Science', 'AI']
    },
    {
        name: 'Rahul Student',
        email: 'rahul@example.com',
        password: 'student123',
        role: 'student',
        phoneNumber: '9876543213',
        isEmailVerified: true
    },
    {
        name: 'Priya Student',
        email: 'priya@example.com',
        password: 'student123',
        role: 'student',
        phoneNumber: '9876543214',
        isEmailVerified: true
    }
];

const sampleCourses = [
    {
        title: 'Complete Web Development Bootcamp 2024',
        subtitle: 'Learn HTML, CSS, JavaScript, React, Node.js and more',
        description: 'Become a full-stack web developer with this comprehensive course. Learn from industry experts and build real-world projects. This course covers everything from basic HTML to advanced React and Node.js.',
        price: 3999,
        mrp: 12999,
        category: 'Web Development',
        level: 'Beginner',
        language: 'English',
        thumbnail: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        whatYouWillLearn: [
            'Build 16 web development projects',
            'Learn HTML5, CSS3, JavaScript, React, Node.js',
            'Master responsive design and modern frameworks',
            'Understand backend development with Node.js',
            'Deploy applications to cloud platforms'
        ],
        requirements: [
            'No prior programming experience needed',
            'A computer with internet connection',
            'Passion to learn web development'
        ],
        targetAudience: [
            'Beginners who want to become web developers',
            'Students wanting to build a career in tech',
            'Professionals looking to upskill'
        ],
        curriculum: [
            {
                title: 'Introduction to Web Development',
                description: 'Get started with web development basics',
                order: 1,
                lectures: [
                    {
                        title: 'Welcome to the Course',
                        description: 'Introduction and course overview',
                        duration: 10,
                        order: 1,
                        isPreview: true
                    },
                    {
                        title: 'How the Internet Works',
                        description: 'Understanding the basics of internet',
                        duration: 15,
                        order: 2,
                        isPreview: false
                    },
                    {
                        title: 'Setting Up Development Environment',
                        description: 'Install necessary tools and editors',
                        duration: 20,
                        order: 3,
                        isPreview: false
                    }
                ]
            },
            {
                title: 'HTML5 Fundamentals',
                description: 'Learn the building blocks of web pages',
                order: 2,
                lectures: [
                    {
                        title: 'HTML Document Structure',
                        description: 'Understanding HTML document structure',
                        duration: 25,
                        order: 1,
                        isPreview: true
                    },
                    {
                        title: 'Working with Text Elements',
                        description: 'Headings, paragraphs, and text formatting',
                        duration: 30,
                        order: 2,
                        isPreview: false
                    },
                    {
                        title: 'Links and Images',
                        description: 'Adding hyperlinks and images',
                        duration: 35,
                        order: 3,
                        isPreview: false
                    },
                    {
                        title: 'Lists and Tables',
                        description: 'Creating ordered, unordered lists and tables',
                        duration: 40,
                        order: 4,
                        isPreview: false
                    },
                    {
                        title: 'Forms and Input Elements',
                        description: 'Building interactive forms',
                        duration: 45,
                        order: 5,
                        isPreview: false
                    }
                ]
            }
        ],
        status: 'published',
        featured: true,
        tags: ['web development', 'javascript', 'react', 'nodejs', 'fullstack']
    },
    {
        title: 'Data Science Mastery: Python, ML & AI',
        subtitle: 'Complete data science course with Python, Machine Learning and AI',
        description: 'Master data science from scratch. Learn Python, data analysis, machine learning, and artificial intelligence. Work on real-world projects and build a strong portfolio.',
        price: 4999,
        mrp: 15999,
        category: 'Data Science',
        level: 'Intermediate',
        language: 'English',
        thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        whatYouWillLearn: [
            'Master Python programming for data science',
            'Build machine learning models',
            'Work with real datasets',
            'Create data visualizations',
            'Deploy ML models to production'
        ],
        requirements: [
            'Basic programming knowledge',
            'Understanding of mathematics',
            'Python basics (optional)'
        ],
        targetAudience: [
            'Aspiring data scientists',
            'Software engineers wanting to transition',
            'Analysts looking to upskill'
        ],
        curriculum: [
            {
                title: 'Python Basics for Data Science',
                description: 'Learn Python programming fundamentals',
                order: 1,
                lectures: [
                    {
                        title: 'Introduction to Python',
                        description: 'Python overview and setup',
                        duration: 15,
                        order: 1,
                        isPreview: true
                    },
                    {
                        title: 'Variables and Data Types',
                        description: 'Understanding Python data types',
                        duration: 25,
                        order: 2,
                        isPreview: false
                    },
                    {
                        title: 'Control Flow',
                        description: 'Loops and conditionals',
                        duration: 30,
                        order: 3,
                        isPreview: false
                    },
                    {
                        title: 'Functions and Modules',
                        description: 'Creating reusable code',
                        duration: 35,
                        order: 4,
                        isPreview: false
                    }
                ]
            }
        ],
        status: 'published',
        featured: true,
        tags: ['python', 'data science', 'machine learning', 'ai', 'analytics']
    },
    {
        title: 'Digital Marketing Pro: SEO, Social Media & Analytics',
        subtitle: 'Master digital marketing with practical strategies',
        description: 'Complete digital marketing course covering SEO, social media marketing, Google Ads, and analytics. Learn from industry experts with real case studies.',
        price: 2999,
        mrp: 8999,
        category: 'Digital Marketing',
        level: 'Beginner',
        language: 'Hindi',
        thumbnail: 'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        whatYouWillLearn: [
            'Master SEO techniques',
            'Social media marketing strategies',
            'Google Ads and PPC campaigns',
            'Email marketing automation',
            'Analytics and reporting'
        ],
        requirements: [
            'No prior marketing experience needed',
            'Interest in digital marketing',
            'Basic computer skills'
        ],
        targetAudience: [
            'Marketing professionals',
            'Business owners',
            'Students wanting to learn digital marketing'
        ],
        status: 'published',
        featured: true,
        tags: ['digital marketing', 'seo', 'social media', 'google ads']
    },
    {
        title: 'UI/UX Design Masterclass: Figma & Adobe XD',
        subtitle: 'Learn UI/UX design from scratch',
        description: 'Master user interface and user experience design. Learn Figma, Adobe XD, design principles, and create stunning designs for web and mobile apps.',
        price: 3499,
        mrp: 9999,
        category: 'Design',
        level: 'Intermediate',
        language: 'English',
        thumbnail: 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        whatYouWillLearn: [
            'Master Figma and Adobe XD',
            'Learn design principles and color theory',
            'Create wireframes and prototypes',
            'Design for web and mobile',
            'Build a design portfolio'
        ],
        requirements: [
            'Basic computer skills',
            'No design experience needed',
            'Interest in design'
        ],
        targetAudience: [
            'Aspiring UI/UX designers',
            'Graphic designers',
            'Product managers',
            'Developers wanting to learn design'
        ],
        status: 'published',
        featured: true,
        tags: ['ui/ux', 'design', 'figma', 'adobe xd', 'prototyping']
    }
];

const sampleAssignments = [
    {
        title: 'HTML Basics Quiz',
        description: 'Test your understanding of HTML fundamentals',
        type: 'quiz',
        totalPoints: 100,
        passingScore: 60,
        questions: [
            {
                question: 'What does HTML stand for?',
                options: [
                    'Hyper Text Markup Language',
                    'High Tech Modern Language',
                    'Hyper Transfer Markup Language',
                    'Home Tool Markup Language'
                ],
                correctAnswer: 'Hyper Text Markup Language',
                points: 10,
                type: 'multiple-choice'
            },
            {
                question: 'Which tag is used for the largest heading?',
                options: ['<h1>', '<heading>', '<h6>', '<head>'],
                correctAnswer: '<h1>',
                points: 10,
                type: 'multiple-choice'
            },
            {
                question: 'The <a> tag is used for creating links.',
                options: ['True', 'False'],
                correctAnswer: 'True',
                points: 10,
                type: 'true-false'
            }
        ],
        timeLimit: 30,
        order: 1,
        isPublished: true
    },
    {
        title: 'CSS Styling Project',
        description: 'Create a responsive webpage using CSS',
        type: 'project',
        totalPoints: 100,
        passingScore: 70,
        questions: [
            {
                question: 'Submit your CSS project files',
                points: 100,
                type: 'coding'
            }
        ],
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        order: 2,
        isPublished: true
    }
];

// Connect to database
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/skillacademy', {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('✅ Connected to MongoDB'))
.catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
});

// Seed function
const seedDatabase = async () => {
    try {
        // Clear existing data
        console.log('🗑️  Clearing existing data...');
        await User.deleteMany({});
        await Course.deleteMany({});
        await Assignment.deleteMany({});
        
        console.log('✅ Existing data cleared');
        
        // Create users with hashed passwords
        console.log('👤 Creating users...');
        const users = [];
        for (const userData of sampleUsers) {
            const hashedPassword = await bcrypt.hash(userData.password, 10);
            const user = await User.create({
                ...userData,
                password: hashedPassword
            });
            users.push(user);
            console.log(`  - Created user: ${user.name} (${user.role})`);
        }
        
        console.log(`✅ Created ${users.length} users`);
        
        // Find instructors
        const instructor1 = users.find(u => u.email === 'amit.sharma@skillacademy.in');
        const instructor2 = users.find(u => u.email === 'priya.patel@skillacademy.in');
        
        // Create courses
        console.log('📚 Creating courses...');
        const courses = [];
        
        // Course 1 with instructor1
        const course1 = await Course.create({
            ...sampleCourses[0],
            instructor: instructor1._id
        });
        courses.push(course1);
        console.log(`  - Created course: ${course1.title}`);
        
        // Update instructor's createdCourses
        await User.findByIdAndUpdate(instructor1._id, {
            $push: { createdCourses: course1._id }
        });
        
        // Course 2 with instructor2
        const course2 = await Course.create({
            ...sampleCourses[1],
            instructor: instructor2._id
        });
        courses.push(course2);
        console.log(`  - Created course: ${course2.title}`);
        
        await User.findByIdAndUpdate(instructor2._id, {
            $push: { createdCourses: course2._id }
        });
        
        // Course 3 with instructor1
        const course3 = await Course.create({
            ...sampleCourses[2],
            instructor: instructor1._id
        });
        courses.push(course3);
        console.log(`  - Created course: ${course3.title}`);
        
        await User.findByIdAndUpdate(instructor1._id, {
            $push: { createdCourses: course3._id }
        });
        
        // Course 4 with instructor2
        const course4 = await Course.create({
            ...sampleCourses[3],
            instructor: instructor2._id
        });
        courses.push(course4);
        console.log(`  - Created course: ${course4.title}`);
        
        await User.findByIdAndUpdate(instructor2._id, {
            $push: { createdCourses: course4._id }
        });
        
        console.log(`✅ Created ${courses.length} courses`);
        
        // Create assignments
        console.log('📝 Creating assignments...');
        
        // Assignment for course1
        const assignment1 = await Assignment.create({
            ...sampleAssignments[0],
            course: course1._id,
            section: 'HTML Fundamentals',
            createdBy: instructor1._id
        });
        console.log(`  - Created assignment: ${assignment1.title}`);
        
        const assignment2 = await Assignment.create({
            ...sampleAssignments[1],
            course: course1._id,
            section: 'CSS Styling',
            createdBy: instructor1._id
        });
        console.log(`  - Created assignment: ${assignment2.title}`);
        
        console.log('✅ Assignments created successfully');
        
        // Enroll students in courses
        console.log('🎓 Enrolling students...');
        const student1 = users.find(u => u.email === 'rahul@example.com');
        const student2 = users.find(u => u.email === 'priya@example.com');
        
        // Enroll student1 in course1 and course2
        course1.enrolledStudents.push(student1._id);
        course1.totalEnrollments = course1.enrolledStudents.length;
        await course1.save();
        
        student1.enrolledCourses.push({
            course: course1._id,
            enrolledAt: new Date(),
            progress: 15
        });
        
        course2.enrolledStudents.push(student1._id);
        course2.totalEnrollments = course2.enrolledStudents.length;
        await course2.save();
        
        student1.enrolledCourses.push({
            course: course2._id,
            enrolledAt: new Date(),
            progress: 0
        });
        
        await student1.save();
        console.log(`  - Enrolled ${student1.name} in 2 courses`);
        
        // Enroll student2 in course1 and course3
        course1.enrolledStudents.push(student2._id);
        course1.totalEnrollments = course1.enrolledStudents.length;
        await course1.save();
        
        student2.enrolledCourses.push({
            course: course1._id,
            enrolledAt: new Date(),
            progress: 45
        });
        
        course3.enrolledStudents.push(student2._id);
        course3.totalEnrollments = course3.enrolledStudents.length;
        await course3.save();
        
        student2.enrolledCourses.push({
            course: course3._id,
            enrolledAt: new Date(),
            progress: 70
        });
        
        await student2.save();
        console.log(`  - Enrolled ${student2.name} in 2 courses`);
        
        console.log('✅ Students enrolled successfully');
        
        // Calculate course statistics
        for (const course of courses) {
            course.calculateStats();
            await course.save();
        }
        
        console.log('\n🎉 Database seeded successfully!');
        console.log('\n📊 Summary:');
        console.log(`  - Users: ${users.length}`);
        console.log(`  - Courses: ${courses.length}`);
        console.log(`  - Assignments: 2`);
        console.log(`  - Enrollments: 4`);
        
        console.log('\n🔑 Test Accounts:');
        console.log('  Admin: admin@skillacademy.in / admin123');
        console.log('  Instructor 1: amit.sharma@skillacademy.in / instructor123');
        console.log('  Instructor 2: priya.patel@skillacademy.in / instructor123');
        console.log('  Student 1: rahul@example.com / student123');
        console.log('  Student 2: priya@example.com / student123');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

// Run seed
seedDatabase();