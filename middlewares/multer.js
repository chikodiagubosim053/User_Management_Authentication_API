const multer = require('multer');



const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, './uploads')
    },
    filename: (req, file, cb) => {
        cb(null, file.originalname);
    }
});

const allowFileTypes = ['image/jpeg', 'image/png', 'image/webp'];

const fileFilter = (req, file, cb) => {
    if (allowFileTypes.includes(file.mimetype)) {
        cb(null, true)
    } else {
        cb(new Error('Only .jpeg, .png, and .webp image files are allowed'), false);
    }
};

const limits = {
    fileSize: 1024 * 1024 * 5
};


const upload = multer({
     storage,
     fileFilter,
     limits
});


module.exports = upload;