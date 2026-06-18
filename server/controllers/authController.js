import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Generisanje tokena
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });
};

// @desc    Registracija novog korisnika
// @route   POST /api/auth/register
// @access  Javno
export const registerUser = async (req, res, next) => {
  const { firstName, lastName, email, password } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      res.status(400);
      return next(new Error('Korisnik sa ovom email adresom već postoji'));
    }

    const user = await User.create({
      firstName,
      lastName,
      email,
      password
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        token: generateToken(user._id)
      });
    } else {
      res.status(400);
      return next(new Error('Nevažeći korisnički podaci'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Prijavljivanje korisnika
// @route   POST /api/auth/login
// @access  Javno
export const loginUser = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        address: user.address,
        phone: user.phone,
        token: generateToken(user._id)
      });
    } else {
      res.status(401);
      return next(new Error('Neispravan email ili lozinka'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Profil ulogovanog korisnika
// @route   GET /api/auth/profile
// @access  Privatno
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        address: user.address,
        phone: user.phone
      });
    } else {
      res.status(404);
      return next(new Error('Korisnik nije pronađen'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Ažuriranje profila korisnika
// @route   PUT /api/auth/profile
// @access  Privatno
export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.firstName = req.body.firstName || user.firstName;
      user.lastName = req.body.lastName || user.lastName;
      user.email = req.body.email || user.email;
      user.phone = req.body.phone !== undefined ? req.body.phone : user.phone;
      
      if (req.body.address) {
        user.address = {
          street: req.body.address.street !== undefined ? req.body.address.street : user.address.street,
          city: req.body.address.city !== undefined ? req.body.address.city : user.address.city,
          postalCode: req.body.address.postalCode !== undefined ? req.body.address.postalCode : user.address.postalCode,
          country: req.body.address.country !== undefined ? req.body.address.country : user.address.country
        };
      }

      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        role: updatedUser.role,
        address: updatedUser.address,
        phone: updatedUser.phone,
        token: generateToken(updatedUser._id)
      });
    } else {
      res.status(404);
      return next(new Error('Korisnik nije pronađen'));
    }
  } catch (error) {
    next(error);
  }
};
