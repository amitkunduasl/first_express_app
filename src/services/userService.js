const User = require('../models/userModel');

class UserService {
  // Business logic for user registration
  static async registerUser(userData) {
    // Additional business logic can go here
    // Example: Send welcome email, validate business rules
    
    return await User.create(userData);
  }

  // Business logic for user login
  static async loginUser(email, password) {
    const user = await User.findByEmail(email);
    
    if (!user) {
      throw new Error('Invalid credentials');
    }
    
    const isValid = await User.verifyPassword(password, user.password);
    
    if (!isValid) {
      throw new Error('Invalid credentials');
    }
    
    return user;
  }
}

module.exports = UserService;