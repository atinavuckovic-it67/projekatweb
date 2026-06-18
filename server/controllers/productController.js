import Product from '../models/Product.js';

// @desc    Preuzimanje svih proizvoda (filtriranje, pretraga, sortiranje)
// @route   GET /api/products
// @access  Javno
export const getProducts = async (req, res, next) => {
  try {
    const { category, gender, size, minPrice, maxPrice, search, sort, limit, featured } = req.query;
    let query = { isActive: true };

    if (category) query.category = category;
    if (gender) query.gender = gender;
    if (featured === 'true') query.isFeatured = true;

    if (size) {
      query.sizes = { $elemMatch: { size: size, stock: { $gt: 0 } } };
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    let sortQuery = { createdAt: -1 };
    if (sort === 'priceAsc') sortQuery = { price: 1 };
    else if (sort === 'priceDesc') sortQuery = { price: -1 };
    else if (sort === 'rating') sortQuery = { averageRating: -1 };

    const limitNum = limit ? parseInt(limit) : 0;
    const products = await Product.find(query).sort(sortQuery).limit(limitNum);
    res.json({ products });
  } catch (error) {
    next(error);
  }
};

// @desc    Preuzimanje jednog proizvoda po ID-u
// @route   GET /api/products/:id
// @access  Javno
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      res.json(product);
    } else {
      res.status(404);
      return next(new Error('Proizvod nije pronađen'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Kreiranje novog proizvoda
// @route   POST /api/products
// @access  Privatno (Admin)
export const createProduct = async (req, res, next) => {
  const { name, description, price, category, gender, images, sizes, brand, isFeatured } = req.body;

  try {
    const product = new Product({
      name, description, price, category, gender,
      images: images || [],
      sizes: sizes || [],
      brand: brand || 'Velvet & Thread',
      isFeatured: isFeatured || false,
    });
    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    next(error);
  }
};

// @desc    Izmena postojećeg proizvoda
// @route   PUT /api/products/:id
// @access  Privatno (Admin)
export const updateProduct = async (req, res, next) => {
  const { name, description, price, category, gender, images, sizes, brand, isActive, isFeatured } = req.body;

  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      return next(new Error('Proizvod nije pronađen'));
    }

    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = price;
    if (category !== undefined) product.category = category;
    if (gender !== undefined) product.gender = gender;
    if (images !== undefined) product.images = images;
    if (sizes !== undefined) product.sizes = sizes;
    if (brand !== undefined) product.brand = brand;
    if (isActive !== undefined) product.isActive = isActive;
    if (isFeatured !== undefined) product.isFeatured = isFeatured;

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error) {
    next(error);
  }
};

// @desc    Brisanje proizvoda
// @route   DELETE /api/products/:id
// @access  Privatno (Admin)
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      await Product.findByIdAndDelete(req.params.id);
      res.json({ message: 'Proizvod je uspešno obrisan' });
    } else {
      res.status(404);
      return next(new Error('Proizvod nije pronađen'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Ažuriranje zaliha za veličine proizvoda
// @route   PUT /api/products/:id/sizes
// @access  Privatno (Admin)
export const updateProductSizes = async (req, res, next) => {
  const { sizes } = req.body; // [{ size: 'M', stock: 15 }, ...]

  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      product.sizes = sizes;
      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404);
      return next(new Error('Proizvod nije pronađen'));
    }
  } catch (error) {
    next(error);
  }
};
