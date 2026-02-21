'use strict';

const express = require('express');
const propertiesRouter = require('./routes/properties');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(express.json());

app.use('/properties', propertiesRouter);

app.use(errorHandler);

module.exports = app;
