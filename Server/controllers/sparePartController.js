const SparePart = require('../models/SparePart');

exports.createSparePart = async (req, res) => {
  try {
    const { name, description, sku, category, supplier, price, originalPrice, condition, fitments, brand, warranty, stock } = req.body;
    
    // Parse fitments if sent as JSON string (from FormData)
    let parsedFitments = fitments;
    if (typeof fitments === 'string') {
      try {
        parsedFitments = JSON.parse(fitments);
      } catch (e) {
        parsedFitments = [];
      }
    }

    const stockNum = parseInt(stock) || 0;

    const sparePart = new SparePart({
      name,
      description,
      sku,
      category,
      supplier,
      price,
      originalPrice,
      condition,
      fitments: parsedFitments || [],
      brand,
      warranty,
      stock: stockNum,
      inStock: stockNum > 0,
      images: req.body.imageUrl ? [req.body.imageUrl] : (req.files?.images?.map(f => f.filename) || [])
    });

    await sparePart.save();
    res.status(201).json({ message: 'Spare part created successfully', sparePart });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllSpareParts = async (req, res) => {
  try {
    const { category, supplier, condition, minPrice, maxPrice, search, vehicleBrand, vehicleModel } = req.query;
    const query = {};

    if (category) query.category = category;
    if (supplier) query.supplier = supplier;
    if (condition) query.condition = condition;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (vehicleBrand) {
      query['fitments.make'] = { $regex: vehicleBrand, $options: 'i' };
    }
    if (vehicleModel) {
      query['fitments.model'] = { $regex: vehicleModel, $options: 'i' };
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } }
      ];
    }

    const parts = await SparePart.find(query)
      .populate('category')
      .populate('supplier', '-password');
    res.status(200).json(parts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSparePartById = async (req, res) => {
  try {
    const sparePart = await SparePart.findById(req.params.id)
      .populate('category')
      .populate('supplier', '-password')
      .populate('fitments.vehicle');
    
    if (!sparePart) {
      return res.status(404).json({ error: 'Spare part not found' });
    }
    res.status(200).json(sparePart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateSparePart = async (req, res) => {
  try {
    const { name, description, price, originalPrice, condition, brand, warranty, stock } = req.body;
    
    let updateFields = { name, description, price, originalPrice, condition, brand, warranty };
    
    if (stock !== undefined) {
      const stockNum = parseInt(stock) || 0;
      updateFields.stock = stockNum;
      updateFields.inStock = stockNum > 0;
    }

    const sparePart = await SparePart.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true, runValidators: true }
    ).populate('category').populate('supplier', '-password');

    if (!sparePart) {
      return res.status(404).json({ error: 'Spare part not found' });
    }

    res.status(200).json({ message: 'Spare part updated successfully', sparePart });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteSparePart = async (req, res) => {
  try {
    const sparePart = await SparePart.findByIdAndDelete(req.params.id);
    if (!sparePart) {
      return res.status(404).json({ error: 'Spare part not found' });
    }
    res.status(200).json({ message: 'Spare part deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.addImages = async (req, res) => {
  try {
    const { id } = req.params;
    const images = req.files?.map(f => f.filename) || [];

    const sparePart = await SparePart.findByIdAndUpdate(
      id,
      { $push: { images: { $each: images } } },
      { new: true }
    );

    res.status(200).json({ message: 'Images added successfully', sparePart });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.addReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, user, rating, comment } = req.body;

    const sparePart = await SparePart.findById(id);
    if (!sparePart) {
      return res.status(404).json({ error: 'Part not found' });
    }

    // Check if user already reviewed this part
    const existingReview = sparePart.reviews.find(r => r.userId?.toString() === userId);
    if (existingReview) {
      return res.status(400).json({ error: 'You have already reviewed this part. Use edit instead.' });
    }

    sparePart.reviews.push({ userId, user, rating, comment });

    // Recalculate average rating
    const totalRating = sparePart.reviews.reduce((sum, r) => sum + r.rating, 0);
    sparePart.rating = totalRating / sparePart.reviews.length;

    await sparePart.save();
    console.log(`[Review Added] Part: ${sparePart.name}, User: ${user}, Rating: ${rating}`);
    res.status(200).json({ message: 'Review added successfully', sparePart });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.editReview = async (req, res) => {
  try {
    const { id, reviewId } = req.params;
    const { userId, rating, comment } = req.body;

    const sparePart = await SparePart.findById(id);
    if (!sparePart) {
      return res.status(404).json({ error: 'Part not found' });
    }

    const review = sparePart.reviews.id(reviewId);
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    // Only the author can edit
    if (review.userId?.toString() !== userId) {
      return res.status(403).json({ error: 'You can only edit your own review' });
    }

    review.rating = rating;
    review.comment = comment;

    // Recalculate average rating
    const totalRating = sparePart.reviews.reduce((sum, r) => sum + r.rating, 0);
    sparePart.rating = totalRating / sparePart.reviews.length;

    await sparePart.save();
    console.log(`[Review Edited] Part: ${sparePart.name}, User: ${review.user}`);
    res.status(200).json({ message: 'Review updated successfully', sparePart });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getPartsByVehicle = async (req, res) => {
  try {
    const { make, model, year } = req.query;
    
    const parts = await SparePart.find({
      'fitments': {
        $elemMatch: {
          make: { $regex: make, $options: 'i' },
          model: { $regex: model, $options: 'i' },
          year: year
        }
      }
    }).populate('category').populate('supplier', '-password');

    res.status(200).json(parts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all unique vehicle brands and models from spare parts
exports.getVehicleFitments = async (req, res) => {
  try {
    const { brand } = req.query;

    // Get all unique brands
    const brands = await SparePart.distinct('fitments.make');
    const uniqueBrands = brands.filter(b => b && b.trim() !== '');

    // If a brand is specified, get models for that brand
    let models = [];
    if (brand) {
      const parts = await SparePart.find({
        'fitments.make': { $regex: `^${brand}$`, $options: 'i' }
      });
      const modelSet = new Set();
      parts.forEach(part => {
        part.fitments.forEach(f => {
          if (f.make && f.make.toLowerCase() === brand.toLowerCase() && f.model) {
            modelSet.add(f.model);
          }
        });
      });
      models = Array.from(modelSet);
    }

    res.status(200).json({ brands: uniqueBrands, models });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
