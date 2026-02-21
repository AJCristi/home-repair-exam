'use strict';

const request = require('supertest');
const app = require('../src/app');
const { _reset } = require('../src/services/propertiesService');

const validProperty = {
  address: {
    streetNumber: '42',
    streetName: 'Brunswick Street',
    suburb: 'Fitzroy',
    state: 'VIC',
    postcode: '3065',
  },
  salePrice: 1000000,
  description: 'Victorian terrace, 3 bed 1 bath.',
};

beforeEach(() => {
  _reset();
});

describe('POST /properties', () => {
  it('should respond 201 with the created property', async () => {
    const res = await request(app).post('/properties').send(validProperty);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      address: validProperty.address,
      salePrice: validProperty.salePrice,
      description: validProperty.description,
    });
    expect(res.body.id).toBeDefined();
  });

  it('should respond 400 when the entire body is missing', async () => {
    const res = await request(app).post('/properties').send({});

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('should respond 400 when address is missing', async () => {
    const { address, ...withoutAddress } = validProperty;
    const res = await request(app).post('/properties').send(withoutAddress);

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('should respond 400 when a required address sub-field is missing', async () => {
    const { suburb, ...addressWithoutSuburb } = validProperty.address;
    const res = await request(app).post('/properties').send({
      ...validProperty,
      address: addressWithoutSuburb,
    });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('should respond 400 when salePrice is missing', async () => {
    const { salePrice, ...withoutPrice } = validProperty;
    const res = await request(app).post('/properties').send(withoutPrice);

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('should respond 400 when salePrice is a string instead of a number', async () => {
    const res = await request(app).post('/properties').send({
      ...validProperty,
      salePrice: '1000000',
    });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('should respond 400 when salePrice is zero', async () => {
    const res = await request(app).post('/properties').send({
      ...validProperty,
      salePrice: 0,
    });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('should respond 400 when salePrice is negative', async () => {
    const res = await request(app).post('/properties').send({
      ...validProperty,
      salePrice: -50000,
    });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('should respond 400 when description is missing', async () => {
    const { description, ...withoutDesc } = validProperty;
    const res = await request(app).post('/properties').send(withoutDesc);

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});

describe('GET /properties', () => {
  it('should respond 200 with an empty array when no properties exist', async () => {
    const res = await request(app).get('/properties');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('should respond 200 with all properties when no suburb filter is supplied', async () => {
    await request(app).post('/properties').send(validProperty);
    await request(app).post('/properties').send({
      ...validProperty,
      address: { ...validProperty.address, suburb: 'Carlton' },
    });

    const res = await request(app).get('/properties');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it('should respond 200 with filtered results when suburb query param is provided', async () => {
    await request(app).post('/properties').send(validProperty);
    await request(app).post('/properties').send({
      ...validProperty,
      address: { ...validProperty.address, suburb: 'Carlton' },
    });

    const res = await request(app).get('/properties?suburb=Fitzroy');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].address.suburb).toBe('Fitzroy');
  });

  it('should respond 200 with an empty array when suburb filter matches nothing', async () => {
    await request(app).post('/properties').send(validProperty);

    const res = await request(app).get('/properties?suburb=Timbuktu');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('should match suburb filter case-insensitively', async () => {
    await request(app).post('/properties').send(validProperty);

    const res = await request(app).get('/properties?suburb=fitzroy');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
  });

  it('should include a pricePosition field on each result', async () => {
    await request(app).post('/properties').send(validProperty);

    const res = await request(app).get('/properties');

    expect(res.status).toBe(200);
    res.body.forEach(p => {
      expect(p).toHaveProperty('pricePosition');
      expect(['above', 'below', 'equal']).toContain(p.pricePosition);
    });
  });
});
