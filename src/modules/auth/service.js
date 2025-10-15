const { User } = require('../../shared/models');
const jwt = require('jsonwebtoken');
const config = require('../../shared/config/app');

class AuthService {
  async register(data) {
    const existing = await User.findOne({ where: { email: data.email } });
    if (existing) {
      throw new Error('User already exists with this email');
    }

    const user = await User.create({
      email: data.email,
      name: data.name,
      passwordHash: data.password, // Will be hashed by beforeCreate hook
      role: data.role || 'contributor'
    });

    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      token
    };
  }

  async login(data) {
    const user = await User.findOne({ where: { email: data.email } });
    
    if (!user || !user.isActive) {
      throw new Error('Invalid credentials');
    }

    const isValid = await user.comparePassword(data.password);
    if (!isValid) {
      throw new Error('Invalid credentials');
    }

    const token = this.generateToken(user);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      token
    };
  }

  async refreshToken(userId) {
    const user = await User.findByPk(userId);
    if (!user || !user.isActive) {
      throw new Error('User not found');
    }

    return this.generateToken(user);
  }

  async getUserById(id) {
    const user = await User.findByPk(id, {
      attributes: { exclude: ['passwordHash'] }
    });

    if (!user) throw new Error('User not found');
    return user;
  }

  async updateProfile(id, data) {
    const user = await User.findByPk(id);
    if (!user) throw new Error('User not found');

    await user.update({
      name: data.name || user.name
    });

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    };
  }

  generateToken(user) {
    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role
      },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );
  }
}

module.exports = new AuthService();