const express = require('express'); 
const authController = require('../controllers/authController');
const { identification } = require('../middlewares/identification');

const router = express.Router();    

router.post('/signup', authController.signup);
router.post('/signin', authController.signin);
router.post('/signout', identification, authController.signout);

router.patch('/send-verification-code', identification, authController.sendVerificationCode);
router.patch('/verify-verification-code', identification, authController.verifyEmail);
router.patch('/change-password', identification, authController.changePassword);
router.patch('/send-forgot-password-code', authController.sendForgotPasswordCode);
router.patch('/verify-forgot-password-code', authController.verifyForgotPasswordCode);

module.exports = router;