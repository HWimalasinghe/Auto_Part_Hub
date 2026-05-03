const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  part: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SparePart',
    required: true
  },
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    default: 0
  },
  minimumThreshold: {
    type: Number,
    default: 5
  },
  location: String,
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  lastRestocked: Date,
  incoming: [{
    quantity: Number,
    expectedDate: Date,
    shipmentId: String
  }],
  sold: {
    type: Number,
    default: 0
  },
  isLowStock: {
    type: Boolean,
    default: false
  }
});

module.exports = mongoose.model('Inventory', inventorySchema);
