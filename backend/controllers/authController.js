const User = require('../models/User');
const { generateToken } = require('../middlewares/auth');

const getUserResponse = (user) => ({
  id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  phone: user.phone,
  role: user.role,
  avatar: user.avatar,
  address: user.address,
  addresses: user.addresses || [],
  wishlist: user.wishlist || [],
  createdAt: user.createdAt,
});

const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone } = req.body;

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'Cet email est déjà utilisé' });
    }

    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.toLowerCase().trim(),
      password,
      phone: phone || '',
    });

    const token = generateToken(user._id);

    res.status(201).json({ success: true, message: 'Inscription réussie', token, user: getUserResponse(user) });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: "Erreur lors de l'inscription" });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email et mot de passe requis' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Identifiants invalides' });
    }

    // Compte créé via Google, sans mot de passe défini.
    if (!user.password) {
      return res.status(401).json({
        success: false,
        code: 'GOOGLE_ACCOUNT',
        message: "Ce compte utilise la connexion Google. Utilisez « Continuer avec Google » ou « Mot de passe oublié ? » pour définir un mot de passe.",
      });
    }

    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({ success: false, message: 'Identifiants invalides' });
    }

    if (user.isBlocked) {
      return res.status(403).json({ success: false, message: 'Ce compte a été suspendu. Contactez le support.' });
    }

    const token = generateToken(user._id);

    res.json({ success: true, message: 'Connexion réussie', token, user: getUserResponse(user) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur lors de la connexion' });
  }
};

const getProfile = async (req, res) => {
  res.json({ success: true, user: getUserResponse(req.user) });
};

const updateProfile = async (req, res, next) => {
  try {
    const { firstName, lastName, phone, address } = req.body;
    const update = { firstName, lastName, phone, updatedAt: Date.now() };
    if (address) update.address = typeof address === 'string' ? JSON.parse(address) : address;
    if (req.file) update.avatar = `/uploads/${req.file.filename}`;

    const user = await User.findByIdAndUpdate(req.user.id, update, { new: true, runValidators: true });

    res.json({ success: true, message: 'Profil mis à jour', user: getUserResponse(user) });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Mot de passe invalide (min. 6 caractères)' });
    }

    const user = await User.findById(req.user.id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Mot de passe actuel incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Mot de passe modifié avec succès' });
  } catch (error) {
    next(error);
  }
};

// ---------- Adresses ----------

const listAddresses = async (req, res) => {
  res.json({ success: true, addresses: req.user.addresses || [] });
};

const addAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const { label, fullName, phone, street, city, zipCode, country, isDefault } = req.body;

    if (isDefault) user.addresses.forEach((a) => { a.isDefault = false; });
    user.addresses.push({
      label,
      fullName,
      phone,
      street,
      city,
      zipCode,
      country,
      isDefault: isDefault || user.addresses.length === 0,
    });
    await user.save();

    res.status(201).json({ success: true, addresses: user.addresses });
  } catch (error) {
    next(error);
  }
};

const updateAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const address = user.addresses.id(req.params.addressId);
    if (!address) return res.status(404).json({ success: false, message: 'Adresse introuvable' });

    if (req.body.isDefault) user.addresses.forEach((a) => { a.isDefault = false; });
    Object.assign(address, req.body);
    await user.save();

    res.json({ success: true, addresses: user.addresses });
  } catch (error) {
    next(error);
  }
};

const deleteAddress = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    user.addresses = user.addresses.filter((a) => a._id.toString() !== req.params.addressId);
    await user.save();

    res.json({ success: true, addresses: user.addresses });
  } catch (error) {
    next(error);
  }
};

// ---------- Wishlist ----------

const getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('wishlist');
    res.json({ success: true, wishlist: user.wishlist });
  } catch (error) {
    next(error);
  }
};

const addToWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user.wishlist.some((id) => id.toString() === req.params.productId)) {
      user.wishlist.push(req.params.productId);
      await user.save();
    }
    res.json({ success: true, wishlist: user.wishlist });
  } catch (error) {
    next(error);
  }
};

const removeFromWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    user.wishlist = user.wishlist.filter((id) => id.toString() !== req.params.productId);
    await user.save();
    res.json({ success: true, wishlist: user.wishlist });
  } catch (error) {
    next(error);
  }
};

const logout = (req, res) => {
  res.json({ success: true, message: 'Déconnexion réussie' });
};

module.exports = {
  getUserResponse,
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
};
