const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const leadSchema = new Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, trim: true },
    source: { type: String, default: "website" },
    message: { type: String, trim: true },
},{ timestamps: true });

module.exports = mongoose.model("Lead", leadSchema);