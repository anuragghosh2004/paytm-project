const mongoose = require("mongoose");
require("dotenv").config();
console.log("Checking URI:", process.env.MONGODB_URI);
mongoose.connect(process.env.MONGODB_URI);
const schema = new mongoose.Schema({
    firstName: String,
    lastName: String,
    password: String,
    username: String
})
const User = mongoose.model("User", schema);
const accountSchema = new mongoose.Schema({
    userid: {
        type: mongoose.Schema.Types.ObjectId,
        ref: User,
        required: true
    },
    balance: {
        type: Number,
        required: true
    }

})
const Account = mongoose.model("Account", accountSchema);

module.exports = { User, Account }