'use strict';

const { Router } = require('express');
const propertiesController = require('../controllers/propertiesController');

const router = Router();

// POST /properties — add a new property
router.post('/', propertiesController.addProperty);

// GET /properties — search properties, optional ?suburb= filter
router.get('/', propertiesController.searchProperties);

module.exports = router;
