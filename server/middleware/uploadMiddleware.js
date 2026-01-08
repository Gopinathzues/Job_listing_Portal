// server/middleware/uploadMiddleware.js

const multer = require('multer');
const path = require('path');
const fs = require('fs'); // Import fs to ensure directories exist

// Ensure the necessary upload directories exist
const ensureDirExists = (dir) => {
    if (!fs.existsSync(dir)){
        fs.mkdirSync(dir, { recursive: true });
    }
};

// Set up storage engine
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let dir;
        
        // Define destination based on field name
        if (file.fieldname === 'resume') {
            dir = 'uploads/resumes/';
        } else if (file.fieldname === 'logo') {
            dir = 'uploads/logos/';
        }
        
        ensureDirExists(dir);
        cb(null, dir); 
    },
    filename: (req, file, cb) => {
        // Use user ID, timestamp, and field name for uniqueness
        cb(null, `${req.user.id}-${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
    }
});

// File filter based on type
const fileFilter = (req, file, cb) => {
    if (file.fieldname === 'resume') {
        const allowedMimes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (!allowedMimes.includes(file.mimetype)) {
            return cb(new Error('Only PDF and DOCX files are allowed for resumes!'), false);
        }
    } else if (file.fieldname === 'logo') {
        const allowedMimes = ['image/jpeg', 'image/png', 'image/gif'];
        if (!allowedMimes.includes(file.mimetype)) {
            return cb(new Error('Only JPEG, PNG, and GIF files are allowed for logos!'), false);
        }
    }
    cb(null, true);
};

// Initialize upload middleware
const upload = multer({
    storage: storage,
    limits: { fileSize: 1024 * 1024 * 5 }, // 5MB limit for all files
    fileFilter: fileFilter,
});

// Define the fields for profile update
const uploadProfileFiles = upload.fields([
    { name: 'resume', maxCount: 1 },
    { name: 'logo', maxCount: 1 }
]);

module.exports = uploadProfileFiles;