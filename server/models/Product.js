import mongoose from 'mongoose';

const sizeSchema = new mongoose.Schema({
  size: {
    type: String,
    required: true,
    // Fleksibilne veličine: odjevne, obuća, one-size
    enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '36', '37', '38', '39', '40', '41', '42', '43', '44', 'One Size']
  },
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  }
});

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Molimo unesite naziv proizvoda'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Molimo unesite opis proizvoda']
  },
  price: {
    type: Number,
    required: [true, 'Molimo unesite cenu proizvoda'],
    min: 0
  },
  category: {
    type: String,
    required: [true, 'Molimo unesite kategoriju proizvoda'],
    enum: ['Majice', 'Pantalone', 'Haljine', 'Jakne', 'Obuća', 'Tašne', 'Aksesori']
  },
  gender: {
    type: String,
    required: [true, 'Molimo unesite pol za proizvod'],
    enum: ['Muško', 'Žensko', 'Unisex']
  },
  images: {
    type: [String],
    default: []
  },
  sizes: {
    type: [sizeSchema],
    required: true
  },
  brand: {
    type: String,
    default: 'Velvet & Thread'
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  numReviews: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);

export default Product;
