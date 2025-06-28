const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'refresh_dev_secret';

const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
};

const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, REFRESH_SECRET);
  } catch (error) {
    return null;
  }
};

const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access token required' });
    }

    const accessToken = authHeader.substring(7);
    const decoded = verifyToken(accessToken);

    if (decoded) {
      req.user = decoded;
      return next();
    }

    // If access token is invalid, check if we have a refresh token
    const refreshToken = req.headers['x-refresh-token'];
    if (!refreshToken) {
      return res.status(401).json({ error: 'Invalid access token and no refresh token provided' });
    }

    const refreshDecoded = verifyRefreshToken(refreshToken);
    if (!refreshDecoded) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    // Get user data from database
    const user = await prisma.user.findUnique({ where: { id: refreshDecoded.id } });
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    // Generate new access token
    const newAccessToken = jwt.sign(
      { id: user.id, email: user.email }, 
      JWT_SECRET, 
      { expiresIn: '15m' }
    );

    // Set the new access token in response headers
    res.setHeader('X-New-Access-Token', newAccessToken);
    req.user = { id: user.id, email: user.email };
    next();
  } catch (error) {
    res.status(401).json({ error: 'Authentication failed' });
  }
};

module.exports = auth; 