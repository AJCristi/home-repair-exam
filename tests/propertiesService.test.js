'use strict';

const { addProperty, searchProperties, _reset } = require('../src/services/propertiesService');

// Input validation is handled at the controller layer — tested in properties.routes.test.js.
// These unit tests cover pure service logic: storage and pricePosition calculation.

const makeAddress = (suburb) => ({
  streetNumber: '1',
  streetName: 'Test Street',
  suburb,
  state: 'VIC',
  postcode: '3000',
});

beforeEach(() => {
  _reset();
});

describe('addProperty', () => {
  it('should return the stored property with an assigned id', () => {
    const property = addProperty({
      address: makeAddress('Fitzroy'),
      salePrice: 1000000,
      description: 'Test property.',
    });

    expect(property).toMatchObject({
      address: makeAddress('Fitzroy'),
      salePrice: 1000000,
      description: 'Test property.',
    });
    expect(property.id).toBeDefined();
  });

  it('should assign a greater id to each subsequent property', () => {
    const first  = addProperty({ address: makeAddress('Fitzroy'), salePrice: 1000000, description: 'First.' });
    const second = addProperty({ address: makeAddress('Fitzroy'), salePrice: 900000,  description: 'Second.' });
    expect(second.id).toBeGreaterThan(first.id);
  });

  it('should persist the property so it appears in subsequent searches', () => {
    addProperty({ address: makeAddress('Fitzroy'), salePrice: 1000000, description: 'Test.' });
    const results = searchProperties({});
    expect(results).toHaveLength(1);
  });

  it('should store the address as a structured object', () => {
    const address = makeAddress('Carlton');
    const property = addProperty({ address, salePrice: 800000, description: 'Test.' });
    expect(property.address).toEqual(address);
  });

  it('should handle adding many properties without id collisions', () => {
    const added = Array.from({ length: 10 }, (_, i) =>
      addProperty({ address: makeAddress('Fitzroy'), salePrice: 500000 + i * 1000, description: `Property ${i}.` })
    );
    const ids = added.map(p => p.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(10);
  });
});

describe('searchProperties', () => {
  it('should return an empty array when the store is empty', () => {
    expect(searchProperties({})).toEqual([]);
    expect(searchProperties({ suburb: 'Fitzroy' })).toEqual([]);
  });

  it('should return all properties when no suburb filter is provided', () => {
    addProperty({ address: makeAddress('Fitzroy'), salePrice: 1000000, description: 'A.' });
    addProperty({ address: makeAddress('Carlton'), salePrice: 800000,  description: 'B.' });

    const results = searchProperties({});
    expect(results).toHaveLength(2);
  });

  it('should return only properties matching the given suburb', () => {
    addProperty({ address: makeAddress('Fitzroy'), salePrice: 1000000, description: 'A.' });
    addProperty({ address: makeAddress('Carlton'), salePrice: 800000,  description: 'B.' });

    const results = searchProperties({ suburb: 'Fitzroy' });
    expect(results).toHaveLength(1);
    expect(results[0].address.suburb).toBe('Fitzroy');
  });

  it('should return an empty array when no properties match the suburb', () => {
    addProperty({ address: makeAddress('Fitzroy'), salePrice: 1000000, description: 'A.' });

    const results = searchProperties({ suburb: 'Windsor' });
    expect(results).toEqual([]);
  });

  it('should match suburb filter case-insensitively', () => {
    addProperty({ address: makeAddress('Fitzroy'), salePrice: 1000000, description: 'A.' });

    expect(searchProperties({ suburb: 'fitzroy' })).toHaveLength(1);
    expect(searchProperties({ suburb: 'FITZROY' })).toHaveLength(1);
    expect(searchProperties({ suburb: 'FiTzRoY' })).toHaveLength(1);
  });

  it('should mark a property as "above" when its price exceeds the suburb average', () => {
    // avg = (800000 + 1200000) / 2 = 1000000
    addProperty({ address: makeAddress('Fitzroy'), salePrice: 800000,  description: 'Low.' });
    addProperty({ address: makeAddress('Fitzroy'), salePrice: 1200000, description: 'High.' });

    const results = searchProperties({ suburb: 'Fitzroy' });
    const high = results.find(p => p.salePrice === 1200000);
    expect(high.pricePosition).toBe('above');
  });

  it('should mark a property as "below" when its price is under the suburb average', () => {
    // avg = (800000 + 1200000) / 2 = 1000000
    addProperty({ address: makeAddress('Fitzroy'), salePrice: 800000,  description: 'Low.' });
    addProperty({ address: makeAddress('Fitzroy'), salePrice: 1200000, description: 'High.' });

    const results = searchProperties({ suburb: 'Fitzroy' });
    const low = results.find(p => p.salePrice === 800000);
    expect(low.pricePosition).toBe('below');
  });

  it('should mark a property as "equal" when its price matches the suburb average exactly', () => {
    // avg = (900000 + 900000) / 2 = 900000
    addProperty({ address: makeAddress('Brunswick'), salePrice: 900000, description: 'A.' });
    addProperty({ address: makeAddress('Brunswick'), salePrice: 900000, description: 'B.' });

    const results = searchProperties({ suburb: 'Brunswick' });
    results.forEach(p => expect(p.pricePosition).toBe('equal'));
  });

  it('should mark a single-property suburb as "equal" (it equals its own average)', () => {
    addProperty({ address: makeAddress('Windsor'), salePrice: 1500000, description: 'Only property.' });

    const results = searchProperties({ suburb: 'Windsor' });
    expect(results[0].pricePosition).toBe('equal');
  });

  it('should compute pricePosition independently per suburb', () => {
    // Fitzroy avg = (800000 + 1200000) / 2 = 1000000
    // Carlton avg = (500000 + 700000)  / 2 = 600000
    addProperty({ address: makeAddress('Fitzroy'), salePrice: 800000,  description: 'Fitzroy low.' });
    addProperty({ address: makeAddress('Fitzroy'), salePrice: 1200000, description: 'Fitzroy high.' });
    addProperty({ address: makeAddress('Carlton'), salePrice: 500000,  description: 'Carlton low.' });
    addProperty({ address: makeAddress('Carlton'), salePrice: 700000,  description: 'Carlton high.' });

    const fitzroy = searchProperties({ suburb: 'Fitzroy' });
    const carlton = searchProperties({ suburb: 'Carlton' });

    expect(fitzroy.find(p => p.salePrice === 800000).pricePosition).toBe('below');
    expect(fitzroy.find(p => p.salePrice === 1200000).pricePosition).toBe('above');
    expect(carlton.find(p => p.salePrice === 500000).pricePosition).toBe('below');
    expect(carlton.find(p => p.salePrice === 700000).pricePosition).toBe('above');
  });

  it('should include pricePosition on all results even when no suburb filter is applied', () => {
    addProperty({ address: makeAddress('Fitzroy'), salePrice: 800000,  description: 'A.' });
    addProperty({ address: makeAddress('Fitzroy'), salePrice: 1200000, description: 'B.' });

    const results = searchProperties({});
    results.forEach(p => {
      expect(p).toHaveProperty('pricePosition');
      expect(['above', 'below', 'equal']).toContain(p.pricePosition);
    });
  });
});
