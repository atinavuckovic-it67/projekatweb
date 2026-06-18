import Review from '../models/Review.js';
import Product from '../models/Product.js';

// @desc    Preuzimanje svih recenzija za proizvod
// @route   GET /api/reviews/:productId
// @access  Javno
export const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.productId })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    next(error);
  }
};

// @desc    Dodavanje recenzije
// @route   POST /api/reviews/:productId
// @access  Privatno
export const addReview = async (req, res, next) => {
  const { rating, comment } = req.body;

  try {
    const product = await Product.findById(req.params.productId);
    if (!product) {
      res.status(404);
      return next(new Error('Proizvod nije pronađen'));
    }

    const existing = await Review.findOne({
      user: req.user._id,
      product: req.params.productId,
    });

    if (existing) {
      res.status(400);
      return next(new Error('Već ste ostavili recenziju za ovaj proizvod'));
    }

    const review = await Review.create({
      user: req.user._id,
      product: req.params.productId,
      rating,
      comment,
    });

    // Ažuriranje prosječne ocjene na proizvodu
    const allReviews = await Review.find({ product: req.params.productId });
    const avgRating = allReviews.reduce((acc, r) => acc + r.rating, 0) / allReviews.length;
    product.averageRating = parseFloat(avgRating.toFixed(1));
    product.numReviews = allReviews.length;
    await product.save();

    const populated = await Review.findById(review._id).populate('user', 'name');
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Brisanje recenzije (admin)
// @route   DELETE /api/reviews/:id
// @access  Admin
export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      res.status(404);
      return next(new Error('Recenzija nije pronađena'));
    }

    await review.deleteOne();

    // Ažuriranje prosječne ocjene na proizvodu
    const allReviews = await Review.find({ product: review.product });
    const product = await Product.findById(review.product);
    if (product) {
      product.numReviews = allReviews.length;
      product.averageRating =
        allReviews.length > 0
          ? parseFloat(
              (allReviews.reduce((acc, r) => acc + r.rating, 0) / allReviews.length).toFixed(1)
            )
          : 0;
      await product.save();
    }

    res.json({ message: 'Recenzija obrisana' });
  } catch (error) {
    next(error);
  }
};
