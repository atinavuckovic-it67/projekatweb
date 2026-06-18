export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403);
    next(new Error('Pristup odbijen. Samo administrator ima pristup ovim podacima.'));
  }
};
