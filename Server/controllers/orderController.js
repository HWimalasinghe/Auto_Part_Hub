const Order = require('../models/Order');
const SparePart = require('../models/SparePart');
const Inventory = require('../models/Inventory');

const generateOrderNumber = () => {
  return 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9).toUpperCase();
};

exports.createOrder = async (req, res) => {
  try {
    const { customer, customerDetails, items, subtotal, tax, shipping, paymentMethod } = req.body;

    // Validate stock for all items before creating order
    const outOfStockItems = [];
    for (const item of items) {
      const part = await SparePart.findById(item.part);
      if (!part) {
        return res.status(400).json({ error: `Part not found: ${item.part}` });
      }
      if (part.stock !== undefined && part.stock < item.quantity) {
        outOfStockItems.push(`${part.name} (available: ${part.stock}, requested: ${item.quantity})`);
      }
    }

    if (outOfStockItems.length > 0) {
      return res.status(400).json({ 
        error: `Insufficient stock for: ${outOfStockItems.join(', ')}` 
      });
    }

    const order = new Order({
      orderNumber: generateOrderNumber(),
      customer,
      customerDetails,
      items,
      subtotal,
      tax,
      shipping,
      total: subtotal + tax + shipping,
      paymentMethod
    });

    await order.save();
    console.log(`[Order Created] ${order.orderNumber} by customer ${customer}`);
    res.status(201).json({ message: 'Order created successfully', order });
  } catch (error) {
    console.log('[Order Create Error]', error.message);
    res.status(500).json({ error: error.message });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const { status, supplierId, customerId } = req.query;
    const query = {};

    if (status) query.status = status;
    if (supplierId) {
      query['items.supplier'] = supplierId;
    }
    if (customerId) {
      query.customer = customerId;
    }

    const orders = await Order.find(query)
      .populate('customer', 'name email phone')
      .populate('items.part')
      .populate('items.supplier', '-password')
      .sort({ createdAt: -1 });

    console.log(`[Orders Fetched] ${orders.length} orders found`);
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone')
      .populate('items.part')
      .populate('items.supplier', '-password');
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    console.log(`[Order Update] ID: ${req.params.id}, New Status: ${status}`);

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: status, updatedAt: Date.now() },
      { new: true }
    ).populate('customer', 'name email phone')
     .populate('items.part')
     .populate('items.supplier', '-password');

    if (!order) {
      console.log('[Order Update] Order NOT found!');
      return res.status(404).json({ error: 'Order not found' });
    }

    console.log(`[Order Update] SUCCESS! ${order.orderNumber} => ${order.status}`);

    // When shipped: reduce stock for each item
    if (status === 'dispatched') {
      for (const item of order.items) {
        const partId = item.part?._id || item.part;
        const qty = item.quantity || 1;
        
        const part = await SparePart.findById(partId);
        if (part) {
          part.stock = Math.max(0, (part.stock || 0) - qty);
          part.inStock = part.stock > 0;
          await part.save();
          console.log(`[Stock Updated] ${part.name}: stock now ${part.stock}`);
        }
      }
    }

    if (status === 'delivered') {
      order.deliveredAt = Date.now();
      await order.save();
    }

    res.status(200).json({ message: 'Order status updated successfully', order });
  } catch (error) {
    console.log('[Order Update Error]', error.message);
    res.status(500).json({ error: error.message });
  }
};

// Customer can edit item quantities (only if order is still pending)
exports.updateOrderItems = async (req, res) => {
  try {
    const { items } = req.body;
    
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ error: 'Cannot edit order after it has been shipped' });
    }

    // Update items and recalculate totals
    order.items = items;
    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    order.subtotal = subtotal;
    order.tax = subtotal * 0.1;
    order.total = subtotal + order.tax + order.shipping;
    order.updatedAt = Date.now();

    await order.save();

    // Re-fetch with populated fields
    const updatedOrder = await Order.findById(order._id)
      .populate('customer', 'name email phone')
      .populate('items.part')
      .populate('items.supplier', '-password');

    console.log(`[Order Items Updated] ${order.orderNumber} - new total: ${order.total}`);
    res.status(200).json({ message: 'Order updated successfully', order: updatedOrder });
  } catch (error) {
    console.log('[Order Items Update Error]', error.message);
    res.status(500).json({ error: error.message });
  }
};

exports.updatePaymentStatus = async (req, res) => {
  try {
    const { paymentStatus, transactionId } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { paymentStatus, transactionId, updatedAt: Date.now() },
      { new: true }
    ).populate('items.part').populate('items.supplier', '-password');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.status(200).json({ message: 'Payment status updated successfully', order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const { reason } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled', notes: reason, updatedAt: Date.now() },
      { new: true }
    ).populate('items.part').populate('items.supplier', '-password');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.status !== 'dispatched' && order.status !== 'delivered') {
      for (const item of order.items) {
        await Inventory.updateOne(
          { part: item.part._id },
          { $inc: { quantity: item.quantity } }
        );
      }
    }

    res.status(200).json({ message: 'Order cancelled successfully', order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Customer can delete order only if pending
exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ error: 'Cannot delete order after it has been shipped' });
    }

    await Order.findByIdAndDelete(req.params.id);
    console.log(`[Order Deleted] ${order.orderNumber}`);
    res.status(200).json({ message: 'Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getOrdersByCustomer = async (req, res) => {
  try {
    const { customerId } = req.query;
    
    const orders = await Order.find({ customer: customerId })
      .populate('items.part')
      .populate('items.supplier', '-password')
      .sort({ createdAt: -1 });
    
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ status: 'pending' });
    const completedOrders = await Order.countDocuments({ status: 'delivered' });
    const totalRevenue = await Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);

    res.status(200).json({
      totalOrders,
      pendingOrders,
      completedOrders,
      totalRevenue: totalRevenue[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
