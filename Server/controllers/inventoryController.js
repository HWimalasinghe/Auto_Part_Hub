const Inventory = require('../models/Inventory');
const SparePart = require('../models/SparePart');

exports.createInventory = async (req, res) => {
  try {
    const { part, supplier, quantity, minimumThreshold, location } = req.body;
    
    const inventory = new Inventory({
      part,
      supplier,
      quantity,
      minimumThreshold: minimumThreshold || 5,
      location
    });

    await inventory.save();
    res.status(201).json({ message: 'Inventory created successfully', inventory });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllInventory = async (req, res) => {
  try {
    const { supplier, isLowStock } = req.query;
    const query = {};

    if (supplier) query.supplier = supplier;
    if (isLowStock === 'true') query.isLowStock = true;

    const inventory = await Inventory.find(query)
      .populate('part')
      .populate('supplier', '-password');
    res.status(200).json(inventory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getInventoryById = async (req, res) => {
  try {
    const inventory = await Inventory.findById(req.params.id)
      .populate('part')
      .populate('supplier', '-password');
    
    if (!inventory) {
      return res.status(404).json({ error: 'Inventory not found' });
    }
    res.status(200).json(inventory);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateInventory = async (req, res) => {
  try {
    const { quantity, minimumThreshold, location } = req.body;
    
    const inventory = await Inventory.findByIdAndUpdate(
      req.params.id,
      { quantity, minimumThreshold, location, lastUpdated: Date.now() },
      { new: true, runValidators: true }
    ).populate('part').populate('supplier', '-password');

    if (!inventory) {
      return res.status(404).json({ error: 'Inventory not found' });
    }

    // Check if stock is low
    if (inventory.quantity <= inventory.minimumThreshold) {
      inventory.isLowStock = true;
    } else {
      inventory.isLowStock = false;
    }
    await inventory.save();

    res.status(200).json({ message: 'Inventory updated successfully', inventory });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteInventory = async (req, res) => {
  try {
    const inventory = await Inventory.findByIdAndDelete(req.params.id);
    if (!inventory) {
      return res.status(404).json({ error: 'Inventory not found' });
    }
    res.status(200).json({ message: 'Inventory deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.reduceStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    const inventory = await Inventory.findById(id);
    if (!inventory) {
      return res.status(404).json({ error: 'Inventory not found' });
    }

    if (inventory.quantity < quantity) {
      return res.status(400).json({ error: 'Insufficient stock' });
    }

    inventory.quantity -= quantity;
    inventory.sold += quantity;
    inventory.lastUpdated = Date.now();
    
    if (inventory.quantity <= inventory.minimumThreshold) {
      inventory.isLowStock = true;
    }

    await inventory.save();
    res.status(200).json({ message: 'Stock reduced successfully', inventory });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.addStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, expectedDate, shipmentId } = req.body;

    const inventory = await Inventory.findByIdAndUpdate(
      id,
      {
        $push: { incoming: { quantity, expectedDate, shipmentId } },
        lastUpdated: Date.now()
      },
      { new: true }
    ).populate('part').populate('supplier', '-password');

    res.status(200).json({ message: 'Stock incoming recorded successfully', inventory });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.receiveStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { shipmentId } = req.body;

    const inventory = await Inventory.findById(id);
    if (!inventory) {
      return res.status(404).json({ error: 'Inventory not found' });
    }

    const shipmentIndex = inventory.incoming.findIndex(s => s.shipmentId === shipmentId);
    if (shipmentIndex === -1) {
      return res.status(404).json({ error: 'Shipment not found' });
    }

    const receivedQuantity = inventory.incoming[shipmentIndex].quantity;
    inventory.quantity += receivedQuantity;
    inventory.incoming.splice(shipmentIndex, 1);
    inventory.lastRestocked = Date.now();
    inventory.isLowStock = inventory.quantity <= inventory.minimumThreshold;

    await inventory.save();
    res.status(200).json({ message: 'Stock received successfully', inventory });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getLowStockAlerts = async (req, res) => {
  try {
    const alerts = await Inventory.find({ isLowStock: true })
      .populate('part')
      .populate('supplier', '-password');
    res.status(200).json(alerts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
