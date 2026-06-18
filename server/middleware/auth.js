import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      // Dekodiranje tokena
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Pronalazenje korisnika iz tokena i postavljanje na req.user
      req.user = await User.findById(decoded.id).select('-password');
      // Support both role-based and isAdmin-based models
      if (req.user && req.user.role === 'admin') req.user.isAdmin = true;

      if (!req.user) {
        res.status(401);
        return next(new Error('Korisnik nije pronađen, autorizacija neuspešna'));
      }

      next();
    } catch (error) {
      console.error(error);
      res.status(401);
      return next(new Error('Niste autorizovani, token nije ispravan'));
    }
  }

  if (!token) {
    res.status(401);
    return next(new Error('Niste autorizovani, token nedostaje'));
  }
};

export const admin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(403);
    next(new Error('Nije dozvoljen pristup, nemate admin privilegije'));
  }
};
