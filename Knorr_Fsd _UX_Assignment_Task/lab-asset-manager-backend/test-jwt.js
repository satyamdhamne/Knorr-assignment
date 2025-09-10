const jwt = require("jsonwebtoken");
const config = require("./config");

console.log("🔐 JWT Configuration Test");
console.log("==========================");
console.log(`JWT Secret: ${config.jwt.secret}`);
console.log(`JWT Expires In: ${config.jwt.expiresIn}`);
console.log("");

// Test JWT token creation
const testUser = {
  id: 1,
  role: 'admin'
};

try {
  const token = jwt.sign(testUser, config.jwt.secret, { expiresIn: config.jwt.expiresIn });
  console.log("✅ JWT Token created successfully:");
  console.log(`Token: ${token}`);
  console.log("");

  // Test JWT token verification
  const decoded = jwt.verify(token, config.jwt.secret);
  console.log("✅ JWT Token verified successfully:");
  console.log(`Decoded payload:`, decoded);
  console.log("");

  // Test token expiration
  const tokenInfo = jwt.decode(token, { complete: true });
  console.log("📊 Token Information:");
  console.log(`Issued at: ${new Date(tokenInfo.payload.iat * 1000)}`);
  console.log(`Expires at: ${new Date(tokenInfo.payload.exp * 1000)}`);
  console.log(`User ID: ${tokenInfo.payload.id}`);
  console.log(`User Role: ${tokenInfo.payload.role}`);

} catch (error) {
  console.error("❌ JWT Error:", error.message);
}

console.log("");
console.log("🎯 Ready for testing!");
console.log("Admin credentials:");
console.log("Email: sam@admin.com");
console.log("Password: Sam@1234");
