import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

// @desc    Kreiranje nove porudžbine
// @route   POST /api/orders
// @access  Privatno
export const createOrder = async (req, res, next) => {
  const { shippingAddress } = req.body;

  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

    if (!cart || cart.items.length === 0) {
      res.status(400);
      return next(new Error('Korpa je prazna'));
    }

    // Provjera zaliha za svaki artikal i računanje ukupne cijene
    const orderItems = [];
    let totalPrice = 0;

    for (const item of cart.items) {
      const product = item.product;
      if (!product) {
        res.status(400);
        return next(new Error('Jedan od proizvoda više nije dostupan'));
      }

      const sizeInfo = product.sizes.find(s => s.size === item.size);
      if (!sizeInfo || sizeInfo.stock < item.quantity) {
        res.status(400);
        return next(new Error(`Nedovoljno zaliha za: ${product.name} (${item.size})`));
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        size: item.size,
        quantity: item.quantity,
        price: product.price,
      });

      totalPrice += product.price * item.quantity;

      // Smanjivanje zaliha
      sizeInfo.stock -= item.quantity;
      await product.save();
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      totalPrice: parseFloat(totalPrice.toFixed(2)),
    });

    // Pražnjenje korpe
    cart.items = [];
    await cart.save();

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

// @desc    Preuzimanje svih porudžbina ulogovanog korisnika
// @route   GET /api/orders/moje
// @access  Privatno
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Preuzimanje jedne porudžbine po ID-u
// @route   GET /api/orders/:id
// @access  Privatno
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
      res.status(404);
      return next(new Error('Porudžbina nije pronađena'));
    }

    // Korisnik može vidjeti samo svoje porudžbine, admin može vidjeti sve
    if (order.user._id.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      res.status(403);
      return next(new Error('Nemate dozvolu za pristup ovoj porudžbini'));
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
};

// @desc    Ažuriranje statusa plaćanja porudžbine (PayPal)
// @route   PUT /api/orders/:id/pay
// @access  Privatno
export const updateOrderToPaid = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      return next(new Error('Porudžbina nije pronađena'));
    }

    order.isPaid = true;
    order.paidAt = Date.now();
    order.status = 'placena';
    order.paypalOrderId = req.body.paypalOrderId || '';

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
};

// @desc    Preuzimanje SVIH porudžbina (admin)
// @route   GET /api/orders
// @access  Admin
export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Ažuriranje statusa porudžbine (admin)
// @route   PUT /api/orders/:id/status
// @access  Admin
export const updateOrderStatus = async (req, res, next) => {
  const { status } = req.body;

  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      return next(new Error('Porudžbina nije pronađena'));
    }

    const validStatuses = ['na_cekanju', 'placena', 'u_obradi', 'isporucena', 'otkazana'];
    if (!validStatuses.includes(status)) {
      res.status(400);
      return next(new Error('Nevažeći status porudžbine'));
    }

    order.status = status;
    if (status === 'isporucena') {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
};
