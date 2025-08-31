// server/routes/addressRoutes.js
const express = require('express');
const router = express.Router();
const AddressController = require('../controllers/addressController');
const { validateAddress, validateId } = require('../middleware/validation');

// Address CRUD routes
router.get('/search', AddressController.search);
router.get('/cities', AddressController.getCities);
router.get('/states', AddressController.getStates);
router.get('/stats', AddressController.getStats);
router.get('/by-city/:city', AddressController.getByCity);
router.get('/by-state/:state', AddressController.getByState);
router.get('/customer/:customerId/count', AddressController.getCustomerAddressCount);
router.get('/:addressId', validateId, AddressController.getById);
router.put('/:addressId', validateId, validateAddress, AddressController.update);
router.delete('/:addressId', validateId, AddressController.delete);

// Batch operations
router.post('/batch', AddressController.createBatch);

module.exports = router;
