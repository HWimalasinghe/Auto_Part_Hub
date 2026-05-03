const express = require('express');
const router = express.Router();
const sparePartController = require('../controllers/sparePartController');

const upload = require('../middleware/upload');

// CRUD operations
router.post('/', upload.fields([{ name: 'images', maxCount: 5 }]), sparePartController.createSparePart);
router.get('/', sparePartController.getAllSpareParts);
router.get('/vehicle/fitment', sparePartController.getPartsByVehicle);
router.get('/vehicle/fitments-list', sparePartController.getVehicleFitments);
router.get('/:id', sparePartController.getSparePartById);
router.put('/:id', sparePartController.updateSparePart);
router.delete('/:id', sparePartController.deleteSparePart);

// Additional operations
router.post('/:id/images', sparePartController.addImages);
router.post('/:id/reviews', sparePartController.addReview);
router.put('/:id/reviews/:reviewId', sparePartController.editReview);

module.exports = router;
