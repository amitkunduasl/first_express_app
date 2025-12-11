const bcrypt = require('bcryptjs');
const { pool } = require('../config/database');

class User {
  // Create a new user
  static async create(userData) {

    const { email, password, name } = userData;
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const sql = `
      INSERT INTO users (email, password, name) 
      VALUES (?, ?, ?)
    `;
    
    try {
      const [result] = await pool.execute(sql, [email, hashedPassword, name]);
      console.log('model debugging...');
      return { id: result.insertId, email, name };
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        throw new Error('Email already exists');
      }
      throw error;
    }
  }

  // Find user by email
  static async findByEmail(email) {
    const sql = 'SELECT * FROM users WHERE email = ?';
    const [rows] = await pool.execute(sql, [email]);
    return rows[0] || null;
  }

  // Find user by ID
  static async findById(id) {
    const sql = 'SELECT id, email, name, created_at FROM users WHERE id = ?';
    const [rows] = await pool.execute(sql, [id]);
    return rows[0] || null;
  }

  // Get all users
  static async findAll() {
    const sql = 'SELECT id, email, name, created_at FROM users';
    const [rows] = await pool.execute(sql);
    return rows;
  }

  // Update user
  static async update(id, userData) {
    const { name, email } = userData;
    const sql = 'UPDATE users SET name = ?, email = ? WHERE id = ?';
    await pool.execute(sql, [name, email, id]);
    return this.findById(id);
  }

  // Delete user
  static async delete(id) {
    const sql = 'DELETE FROM users WHERE id = ?';
    await pool.execute(sql, [id]);
    return true;
  }

  // Verify password
  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = User;