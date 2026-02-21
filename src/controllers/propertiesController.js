'use strict';

const propertiesService = require('../services/propertiesService');

/**
 * POST /properties
 * Body: { address, salePrice, description }
 *
 * address — structured object from the listing form:
 *   { streetNumber, streetName, suburb, state, postcode }
 * salePrice   — sale price in AUD
 * description — free-text listing description
 */
async function addProperty(req, res, next) {
  try {
    const { address, salePrice, description } = req.body;

    const missingAddress = !address ||
      !address.streetNumber ||
      !address.streetName ||
      !address.suburb ||
      !address.state ||
      !address.postcode;

    if (missingAddress || !salePrice || !description) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    if (typeof salePrice !== 'number' || salePrice <= 0) {
      return res.status(400).json({ error: 'Price must be a positive number' });
    }

    const property = propertiesService.addProperty({ address, salePrice, description });

    return res.status(201).json(property);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /properties
 * Query: { suburb? }
 */
async function searchProperties(req, res, next) {
  try {
    const { suburb } = req.query;
    const results = propertiesService.searchProperties({ suburb });
    return res.status(200).json(results);
  } catch (err) {
    next(err);
  }
}

module.exports = { addProperty, searchProperties };
