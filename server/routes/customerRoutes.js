// server/routes/customerRoutes.js
const express = require('express');
const router = express.Router();
const CustomerController = require('../controllers/customerController');
const { validateCustomer, validateAddress, validateId } = require('../middleware/validation');

// Customer CRUD routes
router.get('/', CustomerController.getAll);
router.get('/search', CustomerController.search);
router.get('/cities', CustomerController.getCities);
router.get('/stats', CustomerController.getStats);
router.get('/:id', validateId, CustomerController.getById);
router.post('/', validateCustomer, CustomerController.create);
router.put('/:id', validateId, validateCustomer, CustomerController.update);
router.delete('/:id', validateId, CustomerController.delete);

// Customer address routes (nested)
router.get('/:id/addresses', validateId, CustomerController.getAddresses);
router.post('/:id/addresses', validateId, validateAddress, CustomerController.addAddress);

module.exports = router;
