import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Product from './models/Product.js';
import Order from './models/Order.js';
import Review from './models/Review.js';
import Cart from './models/Cart.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/velvet_thread';

const products = [
  {
    name: 'Klasična Bijela Majica',
    description: 'Visokokvalitetna pamučna majica sa savršenim krojem za svakodnevno nošenje.',
    price: 2999,
    category: 'Majice',
    gender: 'Unisex',
    isFeatured: true,
    sizes: [
      { size: 'XS', stock: 10 }, { size: 'S', stock: 15 }, { size: 'M', stock: 20 },
      { size: 'L', stock: 18 }, { size: 'XL', stock: 12 }, { size: 'XXL', stock: 8 }
    ],
    averageRating: 0, numReviews: 0,
  },
  {
    name: 'Slim Fit Crne Pantalone',
    description: 'Elegantne slim fit pantalone od stretch tkanine. Savršene za poslovne i casual prilike.',
    price: 6499,
    category: 'Pantalone',
    gender: 'Muško',
    isFeatured: true,
    sizes: [
      { size: 'S', stock: 8 }, { size: 'M', stock: 14 }, { size: 'L', stock: 10 },
      { size: 'XL', stock: 6 }, { size: 'XXL', stock: 4 }
    ],
    averageRating: 0, numReviews: 0,
  },
  {
    name: 'Cvjetna Ljetna Haljina',
    description: 'Lagana haljina od viskozne tkanine sa prekrasnim cvjetnim printom. Idealna za letnje dane.',
    price: 5999,
    category: 'Haljine',
    gender: 'Žensko',
    isFeatured: true,
    sizes: [
      { size: 'XS', stock: 5 }, { size: 'S', stock: 12 }, { size: 'M', stock: 15 },
      { size: 'L', stock: 8 }, { size: 'XL', stock: 3 }
    ],
    averageRating: 0, numReviews: 0,
  },
  {
    name: 'Kožna Jakna - Crna',
    description: 'Premium jakna od prave kože sa modernim krojem. Klasičan komad koji traje godinama.',
    price: 24999,
    category: 'Jakne',
    gender: 'Unisex',
    isFeatured: true,
    sizes: [
      { size: 'S', stock: 4 }, { size: 'M', stock: 7 }, { size: 'L', stock: 5 },
      { size: 'XL', stock: 3 }
    ],
    averageRating: 0, numReviews: 0,
  },
  {
    name: 'Kašmir Džemper Krem',
    description: 'Mekani džemper od 100% kašmira. Savršen za hladne dane, neverovatan na dodir.',
    price: 12999,
    category: 'Majice',
    gender: 'Žensko',
    isFeatured: false,
    sizes: [
      { size: 'XS', stock: 6 }, { size: 'S', stock: 9 }, { size: 'M', stock: 11 },
      { size: 'L', stock: 7 }, { size: 'XL', stock: 4 }
    ],
    averageRating: 0, numReviews: 0,
  },
  {
    name: 'Sportske Patike Bijele',
    description: 'Udobne sportske patike sa modernim dizajnom. Odlična amortizacija za svakodnevno nošenje.',
    price: 8999,
    category: 'Obuća',
    gender: 'Unisex',
    isFeatured: true,
    sizes: [
      { size: '38', stock: 6 }, { size: '39', stock: 8 }, { size: '40', stock: 12 },
      { size: '41', stock: 14 }, { size: '42', stock: 10 }, { size: '43', stock: 7 },
      { size: '44', stock: 5 }
    ],
    averageRating: 0, numReviews: 0,
  },
  {
    name: 'Kožna Torba Smeđa',
    description: 'Ručno izrađena torba od genuine kože. Prostrana unutrašnjost i elegantni detalji.',
    price: 15999,
    category: 'Tašne',
    gender: 'Žensko',
    isFeatured: false,
    sizes: [
      { size: 'One Size', stock: 15 }
    ],
    averageRating: 0, numReviews: 0,
  },
  {
    name: 'Traper Jakna Plava',
    description: 'Klasična traper jakna sa modernim detaljima. Timeless komad koji ide uz sve.',
    price: 7999,
    category: 'Jakne',
    gender: 'Unisex',
    isFeatured: false,
    sizes: [
      { size: 'S', stock: 8 }, { size: 'M', stock: 12 }, { size: 'L', stock: 10 },
      { size: 'XL', stock: 6 }, { size: 'XXL', stock: 3 }
    ],
    averageRating: 0, numReviews: 0,
  },
  {
    name: 'Svilena Bluza Bordo',
    description: 'Elegantnah svilena bluza sa labaviim krojem. Idealna za poslovne prilike i večernje izlaske.',
    price: 9499,
    category: 'Majice',
    gender: 'Žensko',
    isFeatured: false,
    sizes: [
      { size: 'XS', stock: 4 }, { size: 'S', stock: 9 }, { size: 'M', stock: 12 },
      { size: 'L', stock: 6 }
    ],
    averageRating: 0, numReviews: 0,
  },
  {
    name: 'Muška Formalna Košulja',
    description: 'Klasična bijela formalna košulja od egipatskog pamuka. Savršena za svaki formalni event.',
    price: 5499,
    category: 'Majice',
    gender: 'Muško',
    isFeatured: false,
    sizes: [
      { size: 'S', stock: 10 }, { size: 'M', stock: 18 }, { size: 'L', stock: 15 },
      { size: 'XL', stock: 10 }, { size: 'XXL', stock: 5 }
    ],
    averageRating: 0, numReviews: 0,
  },
  {
    name: 'Midi Suknja Siva',
    description: 'Elegantna midi suknja od vunene tkanine. Modernizovan klasičan kroj sa stranskim šlicem.',
    price: 6999,
    category: 'Haljine',
    gender: 'Žensko',
    isFeatured: false,
    sizes: [
      { size: 'XS', stock: 5 }, { size: 'S', stock: 8 }, { size: 'M', stock: 10 },
      { size: 'L', stock: 7 }, { size: 'XL', stock: 4 }
    ],
    averageRating: 0, numReviews: 0,
  },
  {
    name: 'Svileni Šal Leopard',
    description: 'Luksuzni svileni šal sa leopard printom. Dodajte dramatičan detalj svakom outfitu.',
    price: 4499,
    category: 'Aksesori',
    gender: 'Žensko',
    isFeatured: false,
    sizes: [
      { size: 'One Size', stock: 20 }
    ],
    averageRating: 0, numReviews: 0,
  },
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Konekcija na MongoDB uspostavljena');

    // Brisanje postojećih podataka
    await Order.deleteMany({});
    await Review.deleteMany({});
    await Cart.deleteMany({});
    await Product.deleteMany({});
    await User.deleteMany({});
    console.log('🗑️  Stari podaci obrisani');

    // Kreiranje admin korisnika (pre-save hook hešira lozinku)
    const admin = await User.create({
      firstName: 'Admin',
      lastName: 'Korisnik',
      email: 'admin@velvetthread.com',
      password: 'admin123',
      role: 'admin',
    });
    console.log(`👤 Admin kreiran: ${admin.email} / lozinka: admin123`);

    // Kreiranje test korisnika
    const testUser = await User.create({
      firstName: 'Marko',
      lastName: 'Marković',
      email: 'marko@test.com',
      password: 'user123',
      role: 'user',
    });
    console.log(`👤 Test korisnik kreiran: ${testUser.email} / lozinka: user123`);

    // Kreiranje proizvoda
    const createdProducts = await Product.insertMany(products);
    console.log(`👗 Kreirano ${createdProducts.length} proizvoda`);

    console.log('\n🎉 Seed završen!\n');
    console.log('Kredencijali:');
    console.log('  Admin:  admin@velvetthread.com / admin123');
    console.log('  Kupac:  marko@test.com / user123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Greška pri seed-ovanju:', error);
    process.exit(1);
  }
};

seedDatabase();
