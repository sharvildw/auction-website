const bcrypt = require('bcryptjs');

const users = [
  {
    name: 'Admin User',
    email: 'admin@example.com',
    password: 'password123',
    role: 'admin',
    profileImage: 'https://i.pravatar.cc/150?img=11'
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    role: 'user',
    profileImage: 'https://i.pravatar.cc/150?img=12'
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'password123',
    role: 'user',
    profileImage: 'https://i.pravatar.cc/150?img=5'
  }
];

module.exports = users;
