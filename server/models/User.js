import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'Molimo unesite ime'],
    trim: true
  },
  lastName: {
    type: String,
    required: [true, 'Molimo unesite prezime'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Molimo unesite email adresu'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      'Molimo unesite ispravnu email adresu'
    ]
  },
  password: {
    type: String,
    required: [true, 'Molimo unesite lozinku'],
    minlength: [6, 'Lozinka mora imati najmanje 6 karaktera']
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  address: {
    street: { type: String, default: '' },
    city: { type: String, default: '' },
    postalCode: { type: String, default: '' },
    country: { type: String, default: '' }
  },
  phone: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Metoda za poredjenje lozinki
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Hesiranje lozinke pre cuvanja u bazi
userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model('User', userSchema);

export default User;
