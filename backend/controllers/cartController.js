const User = require('../models/User');
const Product = require('../models/Product');

const getCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate('cart.product');
    
    res.json({
      success: true,
      cart: user.cart
    });
  } catch (error) {
    next(error);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Produit non trouvé' });
    }
    
    const user = await User.findById(req.user.id);
    
    const existingItemIndex = user.cart.findIndex(
      item => item.product.toString() === productId
    );
    
    if (existingItemIndex > -1) {
      user.cart[existingItemIndex].quantity += quantity;
    } else {
      user.cart.push({
        product: productId,
        quantity
      });
    }
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Produit ajouté au panier',
      cart: user.cart
    });
  } catch (error) {
    next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    
    if (quantity < 1) {
      return res.status(400).json({ message: 'La quantité doit être au moins 1' });
    }
    
    const user = await User.findById(req.user.id);
    
    const itemIndex = user.cart.findIndex(
      item => item._id.toString() === itemId
    );
    
    if (itemIndex === -1) {
      return res.status(404).json({ message: 'Article non trouvé dans le panier' });
    }
    
    user.cart[itemIndex].quantity = quantity;
    await user.save();
    
    res.json({
      success: true,
      message: 'Panier mis à jour',
      cart: user.cart
    });
  } catch (error) {
    next(error);
  }
};

const removeFromCart = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    
    const user = await User.findById(req.user.id);
    
    user.cart = user.cart.filter(
      item => item._id.toString() !== itemId
    );
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Article retiré du panier',
      cart: user.cart
    });
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    
    user.cart = [];
    await user.save();
    
    res.json({
      success: true,
      message: 'Panier vidé'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
};