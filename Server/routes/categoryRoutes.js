const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');

const upload = require('../middleware/upload');

// CRUD operations
router.post('/', upload.single('image'), categoryController.createCategory);
router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategoryById);
router.put('/:id', categoryController.updateCategory);
router.put('/:id/toggle', categoryController.toggleCategory);
router.delete('/:id', categoryController.deleteCategory);
router.get('/:id/subcategories', categoryController.getSubcategories);

module.exports = router;
