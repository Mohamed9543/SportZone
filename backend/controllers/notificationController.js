const Notification = require('../models/Notification');

// Helper interne réutilisé par les autres contrôleurs (commandes, avis, wishlist...)
// pour créer une notification sans dupliquer la logique à chaque endroit.
const notify = async (userId, type, title, message, link) => {
  if (!userId) return; // pas de notification pour les commandes invité
  try {
    await Notification.create({ user: userId, type, title, message, link });
  } catch (error) {
    console.error('❌ Erreur création notification:', error.message);
  }
};

const getMyNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user.id }).sort('-createdAt').limit(50);
    const unreadCount = await Notification.countDocuments({ user: req.user.id, read: false });
    res.json({ success: true, notifications, unreadCount });
  } catch (error) {
    next(error);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { read: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ success: false, message: 'Notification introuvable' });
    res.json({ success: true, notification });
  } catch (error) {
    next(error);
  }
};

const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user.id, read: false }, { read: true });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

module.exports = { notify, getMyNotifications, markAsRead, markAllAsRead };
