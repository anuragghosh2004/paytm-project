require("dotenv").config();

const JWT_Secret = process.env.JWT_SECRET || "mojaimoja";
if (!JWT_Secret) {
  throw new Error("JWT_SECRET is not defined in environment variables");
}
module.exports = { JWT_Secret };