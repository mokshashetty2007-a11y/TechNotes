
const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    device: {
      type: String,
      required: true
    },
    issue: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed"],
      default: "Pending"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Ticket", ticketSchema);
