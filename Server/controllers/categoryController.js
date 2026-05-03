const Category = require('../models/Category');
const SparePart = require('../models/SparePart');

exports.createCategory = async (req, res) => {
  try {
    const { name, description, image, icon, parentCategory } = req.body;
    
    const category = new Category({
      name,
      description,
      image: req.file ? req.file.filename : image,
      icon,
      parentCategory: parentCategory || null
    });

    await category.save();
    res.status(201).json({ message: 'Category created successfully', category });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllCategories = async (req, res) => {
  try {
    const { role } = req.query;

    // Suppliers see all categories; Customers see only active ones
    const query = role === 'supplier' ? {} : { isActive: true };

    const categories = await Category.find(query).populate('parentCategory');
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getCategoryById = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id).populate('parentCategory');
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.status(200).json(category);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { name, description, image, icon, parentCategory } = req.body;
    
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, description, image, icon, parentCategory },
      { new: true, runValidators: true }
    ).populate('parentCategory');

    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    res.status(200).json({ message: 'Category updated successfully', category });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Toggle category active/disabled
exports.toggleCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    category.isActive = !category.isActive;
    await category.save();

    console.log(`[Category Toggle] ${category.name} is now ${category.isActive ? 'ACTIVE' : 'DISABLED'}`);
    res.status(200).json({ 
      message: `Category ${category.isActive ? 'enabled' : 'disabled'} successfully`, 
      category 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete category permanently + its parts
exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    // Delete all parts in this category
    const deletedParts = await SparePart.deleteMany({ category: req.params.id });
    console.log(`[Category Delete] Deleted ${deletedParts.deletedCount} parts in category "${category.name}"`);

    await Category.findByIdAndDelete(req.params.id);
    console.log(`[Category Delete] Category "${category.name}" permanently deleted`);

    res.status(200).json({ message: 'Category and its parts deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getSubcategories = async (req, res) => {
  try {
    const subcategories = await Category.find({ parentCategory: req.params.id });
    res.status(200).json(subcategories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
