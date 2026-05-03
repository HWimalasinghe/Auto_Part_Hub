const Supplier = require('../models/Supplier');
const jwt = require('jsonwebtoken');

exports.registerSupplier = async (req, res) => {
  try {
    const { businessName, email, password, phone, address, city, state, zipCode, country, businessLicense } = req.body;
    
    const existingSupplier = await Supplier.findOne({ email });
    if (existingSupplier) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const supplier = new Supplier({
      businessName,
      email,
      password,
      phone,
      address,
      city,
      state,
      zipCode,
      country,
      businessLicense
    });

    await supplier.save();
    
    const token = jwt.sign(
      { id: supplier._id, email: supplier.email },
      process.env.JWT_SECRET || 'your_jwt_secret_key_here',
      { expiresIn: '7d' }
    );

    res.status(201).json({ message: 'Supplier registered successfully', token, user: { id: supplier._id, businessName: supplier.businessName, email: supplier.email, role: 'supplier' } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.loginSupplier = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const supplier = await Supplier.findOne({ email });
    if (!supplier) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isPasswordValid = await supplier.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: supplier._id, email: supplier.email },
      process.env.JWT_SECRET || 'your_jwt_secret_key_here',
      { expiresIn: '7d' }
    );

    res.status(200).json({ message: 'Login successful', token, user: { id: supplier._id, businessName: supplier.businessName, email: supplier.email, role: 'supplier' } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllSuppliers = async (req, res) => {
  try {
    const suppliers = await Supplier.find({ verificationStatus: 'verified' }).select('-password');
    res.status(200).json(suppliers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSupplierById = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id).select('-password');
    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }
    res.status(200).json(supplier);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateSupplier = async (req, res) => {
  try {
    const { businessName, phone, address, city, state, zipCode, country, image } = req.body;
    
    const supplier = await Supplier.findByIdAndUpdate(
      req.params.id,
      { businessName, phone, address, city, state, zipCode, country, image },
      { new: true, runValidators: true }
    ).select('-password');

    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    res.status(200).json({ message: 'Supplier updated successfully', supplier });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findByIdAndDelete(req.params.id);
    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }
    res.status(200).json({ message: 'Supplier deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSupplierDashboard = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.user.id).select('-password');
    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }
    res.status(200).json(supplier);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
