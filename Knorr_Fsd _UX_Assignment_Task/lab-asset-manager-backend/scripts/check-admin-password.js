const bcrypt = require('bcrypt');

// The hashed password from your database
const hashedPassword = '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';

// Common passwords to test
const commonPasswords = [
  'password',
  'admin',
  '123456',
  'Sam@1234',
  'sam@1234',
  'Sam1234',
  'sam1234',
  'admin123',
  'password123',
  'test',
  'Test@123',
  'test@123'
];

console.log('🔍 Checking common passwords against the hash...\n');

async function checkPasswords() {
  for (const password of commonPasswords) {
    try {
      const isMatch = await bcrypt.compare(password, hashedPassword);
      if (isMatch) {
        console.log(`FOUND MATCH! The password is: "${password}"`);
        return;
      } else {
        console.log(`"${password}" - No match`);
      }
    } catch (error) {
      console.log(`Error checking "${password}":`, error.message);
    }
  }
  
  console.log('\nNo match found with common passwords.');
  console.log('You might need to reset the admin password or check the original password.');
}

checkPasswords();
