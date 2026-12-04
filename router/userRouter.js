const router = require('express').Router();


const { register, sendOTP, resendOTP, verifyOTP, login, forgotPassword, resetPassword, changePassword, getProfile, updateProfile, uploadProfilePicture } = require('../controller/userController');

const { auth } = require('../middlewares/authorization');

const { registerValidation, verifyOTPValidation, loginValidation, forgotPasswordValidation, resetPasswordValidation, changePasswordValidation, updateProfileValidation }  = require('../middlewares/validation');

const upload = require('../middlewares/multer'); 




router.post('/register', registerValidation, register);
router.post('/send-otp', sendOTP);
router.post('/resend-otp', resendOTP);
router.post('/verify-otp', verifyOTPValidation, verifyOTP);
router.post('/login', loginValidation, login);
router.post('/forgot-password', forgotPasswordValidation, forgotPassword);
router.post('/reset-password', resetPasswordValidation, resetPassword);
router.post('/change-password', auth, changePasswordValidation, changePassword);



router.get('/getProfile', auth, getProfile);
router.patch('/updateProfile', auth, updateProfileValidation, updateProfile);  
router.put('/profile-picture', auth, upload.single('profilePicture'), uploadProfilePicture);


module.exports = router;