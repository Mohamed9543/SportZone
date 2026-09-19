const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const { authLimiter, otpRequestLimiter, otpVerifyLimiter } = require('../middlewares/rateLimit');
const {
  registerRules,
  loginRules,
  changePasswordRules,
  forgotPasswordRules,
  verifyOtpRules,
  resetPasswordRules,
  googleLoginRules,
} = require('../middlewares/validators');
const { forgotPassword, verifyOtp, resetPassword } = require('../controllers/passwordResetController');
const { googleLogin } = require('../controllers/googleAuthController');
const {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  listAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  logout,
} = require('../controllers/authController');

router.post('/register', authLimiter, registerRules, register);
router.post('/login', authLimiter, loginRules, login);
router.post('/logout', logout);

// Connexion Google (jeton vérifié côté serveur) et réinitialisation du mot de passe par OTP
router.post('/google', authLimiter, googleLoginRules, googleLogin);
router.post('/forgot-password', otpRequestLimiter, forgotPasswordRules, forgotPassword);
router.post('/verify-otp', otpVerifyLimiter, verifyOtpRules, verifyOtp);
router.post('/reset-password', otpVerifyLimiter, resetPasswordRules, resetPassword);

router.get('/profile', protect, getProfile);
router.put('/profile', protect, upload.single('avatar'), updateProfile);
router.put('/password', protect, changePasswordRules, changePassword);

router.get('/addresses', protect, listAddresses);
router.post('/addresses', protect, addAddress);
router.put('/addresses/:addressId', protect, updateAddress);
router.delete('/addresses/:addressId', protect, deleteAddress);

router.get('/wishlist', protect, getWishlist);
router.post('/wishlist/:productId', protect, addToWishlist);
router.delete('/wishlist/:productId', protect, removeFromWishlist);

module.exports = router;
