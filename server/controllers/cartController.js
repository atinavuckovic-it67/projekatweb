import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

// @desc    Preuzimanje korpe ulogovanog korisnika
// @route   GET /api/cart
// @access  Privatno
export const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

    // Ako korpa ne postoji, kreiramo novu, praznu korpu
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    res.json(cart);
  } catch (error) {
    next(error);
  }
};

// @desc    Dodavanje stavke u korpu
// @route   POST /api/cart/add
// @access  Privatno
export const addToCart = async (req, res, next) => {
  const { productId, size, quantity } = req.body;

  try {
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      return next(new Error('Proizvod nije pronađen'));
    }

    // Provera zaliha
    const sizeInfo = product.sizes.find(s => s.size === size);
    if (!sizeInfo) {
      res.status(400);
      return next(new Error('Izabrana veličina ne postoji za ovaj proizvod'));
    }

    if (sizeInfo.stock < quantity) {
      res.status(400);
      return next(new Error(`Nedovoljno zaliha. Dostupna količina za veličinu ${size} je ${sizeInfo.stock}`));
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    // Provera da li stavka vec postoji u korpi
    const itemIndex = cart.items.findIndex(
      item => item.product.toString() === productId && item.size === size
    );

    if (itemIndex > -1) {
      // Stavka postoji, povecavamo kolicinu
      const newQuantity = cart.items[itemIndex].quantity + quantity;
      
      // Ponovna provera zaliha za novu ukupnu kolicinu
      if (sizeInfo.stock < newQuantity) {
        res.status(400);
        return next(new Error(`Nemoguće dodati traženu količinu. Već imate ${cart.items[itemIndex].quantity} kom. u korpi, a na stanju je ukupno ${sizeInfo.stock}`));
      }
      
      cart.items[itemIndex].quantity = newQuantity;
    } else {
      // Stavka ne postoji, dodajemo je
      cart.items.push({ product: productId, size, quantity });
    }

    await cart.save();
    
    // Vracamo popunjenu korpu
    const populatedCart = await Cart.findById(cart._id).populate('items.product');
    res.status(200).json(populatedCart);
  } catch (error) {
    next(error);
  }
};

// @desc    Ažuriranje količine stavke u korpi
// @route   PUT /api/cart/update
// @access  Privatno
export const updateCartItem = async (req, res, next) => {
  const { productId, size, quantity } = req.body;

  try {
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      return next(new Error('Proizvod nije pronađen'));
    }

    // Provera zaliha
    const sizeInfo = product.sizes.find(s => s.size === size);
    if (!sizeInfo) {
      res.status(400);
      return next(new Error('Izabrana veličina ne postoji za ovaj proizvod'));
    }

    if (sizeInfo.stock < quantity) {
      res.status(400);
      return next(new Error(`Nedovoljno zaliha. Maksimalna dostupna količina je ${sizeInfo.stock}`));
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      return next(new Error('Korpa nije pronađena'));
    }

    const itemIndex = cart.items.findIndex(
      item => item.product.toString() === productId && item.size === size
    );

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity = quantity;
      await cart.save();
      
      const populatedCart = await Cart.findById(cart._id).populate('items.product');
      res.json(populatedCart);
    } else {
      res.status(404);
      return next(new Error('Stavka nije pronađena u korpi'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Uklanjanje stavke iz korpe
// @route   DELETE /api/cart/remove/:productId/:size
// @access  Privatno
export const removeFromCart = async (req, res, next) => {
  const { productId, size } = req.params;

  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      return next(new Error('Korpa nije pronađena'));
    }

    cart.items = cart.items.filter(
      item => !(item.product.toString() === productId && item.size === size)
    );

    await cart.save();
    
    const populatedCart = await Cart.findById(cart._id).populate('items.product');
    res.json(populatedCart);
  } catch (error) {
    next(error);
  }
};

// @desc    Pražnjenje korpe
// @route   DELETE /api/cart/clear
// @access  Privatno
export const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      return next(new Error('Korpa nije pronađena'));
    }

    cart.items = [];
    await cart.save();

    res.json(cart);
  } catch (error) {
    next(error);
  }
};
