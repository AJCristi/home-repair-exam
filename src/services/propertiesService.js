'use strict';

/**
 * In-memory store.
 * Each record: { id, address, salePrice, description }
 *
 * address is a structured object — the same shape the listing frontend
 * already holds from its form fields:
 *   { streetNumber, streetName, suburb, state, postcode }
 *
 * Suburb is accessed via record.address.suburb — no string parsing required.
 */
const properties = [
  { id: 1, address: { streetNumber: '42', streetName: 'Brunswick Street', suburb: 'Fitzroy', state: 'VIC', postcode: '3065' }, salePrice: 1250000, description: 'Victorian terrace with original features, 3 bed 1 bath.' },
  { id: 2, address: { streetNumber: '7', streetName: 'Smith Street', suburb: 'Fitzroy', state: 'VIC', postcode: '3065' }, salePrice: 980000, description: 'Renovated 2 bed apartment, rooftop terrace.' },
  { id: 3, address: { streetNumber: '15', streetName: 'Gore Street', suburb: 'Fitzroy', state: 'VIC', postcode: '3065' }, salePrice: 1450000, description: 'Spacious 4 bed family home with period detail.' },
  { id: 4, address: { streetNumber: '3', streetName: 'Johnston Street', suburb: 'Fitzroy', state: 'VIC', postcode: '3065' }, salePrice: 870000, description: 'Cosy 1 bed terrace, walking distance to cafes.' },
  { id: 5, address: { streetNumber: '88', streetName: 'Rose Street', suburb: 'Fitzroy', state: 'VIC', postcode: '3065' }, salePrice: 1100000, description: 'Architect-designed 3 bed with rear garden.' },

  { id: 6, address: { streetNumber: '12', streetName: 'Acland Street', suburb: 'St Kilda', state: 'VIC', postcode: '3182' }, salePrice: 1500000, description: 'Art Deco 3 bed with bay views.' },
  { id: 7, address: { streetNumber: '5', streetName: 'Barkly Street', suburb: 'St Kilda', state: 'VIC', postcode: '3182' }, salePrice: 920000, description: 'Bright 2 bed apartment, one car space.' },
  { id: 8, address: { streetNumber: '31', streetName: 'Fitzroy Street', suburb: 'St Kilda', state: 'VIC', postcode: '3182' }, salePrice: 2100000, description: 'Grand 5 bed Edwardian with original ballroom.' },
  { id: 9, address: { streetNumber: '9', streetName: 'Grey Street', suburb: 'St Kilda', state: 'VIC', postcode: '3182' }, salePrice: 1350000, description: 'Renovated 3 bed townhouse, entertainer\'s deck.' },
  { id: 10, address: { streetNumber: '22', streetName: 'Carlisle Street', suburb: 'St Kilda', state: 'VIC', postcode: '3182' }, salePrice: 780000, description: 'Studio apartment steps from the beach.' },

  { id: 11, address: { streetNumber: '4', streetName: 'Lygon Street', suburb: 'Carlton', state: 'VIC', postcode: '3053' }, salePrice: 890000, description: 'Charming 2 bed terrace, heritage overlay.' },
  { id: 12, address: { streetNumber: '66', streetName: 'Faraday Street', suburb: 'Carlton', state: 'VIC', postcode: '3053' }, salePrice: 1150000, description: 'Double-storey 3 bed, north-facing courtyard.' },
  { id: 13, address: { streetNumber: '19', streetName: 'Rathdowne Street', suburb: 'Carlton', state: 'VIC', postcode: '3053' }, salePrice: 760000, description: '1 bed apartment with secure parking.' },
  { id: 14, address: { streetNumber: '8', streetName: 'Elgin Street', suburb: 'Carlton', state: 'VIC', postcode: '3053' }, salePrice: 1300000, description: 'Fully restored 4 bed Victorian, original fireplaces.' },
  { id: 15, address: { streetNumber: '37', streetName: 'Drummond Street', suburb: 'Carlton', state: 'VIC', postcode: '3053' }, salePrice: 975000, description: 'Updated 2 bed with open-plan living.' },

  { id: 16, address: { streetNumber: '101', streetName: 'Chapel Street', suburb: 'Windsor', state: 'VIC', postcode: '3181' }, salePrice: 1050000, description: 'Contemporary 2 bed above boutique retail.' },
  { id: 17, address: { streetNumber: '14', streetName: 'Punt Road', suburb: 'Windsor', state: 'VIC', postcode: '3181' }, salePrice: 1750000, description: 'Large 4 bed family home with pool.' },
  { id: 18, address: { streetNumber: '6', streetName: 'Alma Road', suburb: 'Windsor', state: 'VIC', postcode: '3181' }, salePrice: 830000, description: 'Stylish 1 bed with private courtyard.' },
  { id: 19, address: { streetNumber: '29', streetName: 'Windsor Street', suburb: 'Windsor', state: 'VIC', postcode: '3181' }, salePrice: 1400000, description: 'Classic 3 bed with period features intact.' },
  { id: 20, address: { streetNumber: '55', streetName: 'High Street', suburb: 'Windsor', state: 'VIC', postcode: '3181' }, salePrice: 960000, description: 'Renovated 2 bed semi-detached, rear lane access.' },

  { id: 21, address: { streetNumber: '11', streetName: 'Smith Street', suburb: 'Collingwood', state: 'VIC', postcode: '3066' }, salePrice: 1350000, description: 'Converted warehouse loft, exposed brick, 2 bed mezzanine.' },
  { id: 22, address: { streetNumber: '78', streetName: 'Johnston Street', suburb: 'Collingwood', state: 'VIC', postcode: '3066' }, salePrice: 620000, description: 'Ground-floor 1 bed in boutique block, courtyard.' },
  { id: 23, address: { streetNumber: '5', streetName: 'Langridge Street', suburb: 'Collingwood', state: 'VIC', postcode: '3066' }, salePrice: 1800000, description: 'New build 4 bed with rooftop terrace and city views.' },
  { id: 24, address: { streetNumber: '33', streetName: 'Cambridge Street', suburb: 'Collingwood', state: 'VIC', postcode: '3066' }, salePrice: 950000, description: 'Victorian 2 bed, original Baltic pine floors.' },
  { id: 25, address: { streetNumber: '200', streetName: 'Hoddle Street', suburb: 'Collingwood', state: 'VIC', postcode: '3066' }, salePrice: 1100000, description: 'Townhouse 3 bed, double garage, quiet rear position.' },

  { id: 26, address: { streetNumber: '2', streetName: 'Burwood Road', suburb: 'Hawthorn', state: 'VIC', postcode: '3122' }, salePrice: 2400000, description: 'Grand Edwardian 5 bed, formal gardens, double garage.' },
  { id: 27, address: { streetNumber: '19', streetName: 'Riversdale Road', suburb: 'Hawthorn', state: 'VIC', postcode: '3122' }, salePrice: 1950000, description: 'Renovated 4 bed with heated pool and wine cellar.' },
  { id: 28, address: { streetNumber: '47', streetName: 'Power Street', suburb: 'Hawthorn', state: 'VIC', postcode: '3122' }, salePrice: 1600000, description: 'Contemporary 3 bed architect build, north-facing garden.' },
  { id: 29, address: { streetNumber: '8', streetName: 'Auburn Road', suburb: 'Hawthorn', state: 'VIC', postcode: '3122' }, salePrice: 3100000, description: 'Landmark Victorian mansion, 6 bed, original ballroom.' },
  { id: 30, address: { streetNumber: '61', streetName: 'Barkers Road', suburb: 'Hawthorn', state: 'VIC', postcode: '3122' }, salePrice: 1200000, description: 'Entry-level 2 bed apartment, secure complex, river views.' },

  { id: 31, address: { streetNumber: '14', streetName: 'Sydney Road', suburb: 'Brunswick', state: 'VIC', postcode: '3056' }, salePrice: 850000, description: '2 bed terrace, exposed brick, minutes to trams.' },
  { id: 32, address: { streetNumber: '3', streetName: 'Barkly Street', suburb: 'Brunswick', state: 'VIC', postcode: '3056' }, salePrice: 850000, description: '2 bed terrace, mirror layout to no. 14, same street.' },
  { id: 33, address: { streetNumber: '22', streetName: 'Dawson Street', suburb: 'Brunswick', state: 'VIC', postcode: '3056' }, salePrice: 1050000, description: 'Updated 3 bed family home, large backyard, off-street parking.' },
  { id: 34, address: { streetNumber: '9', streetName: 'Albert Street', suburb: 'Brunswick', state: 'VIC', postcode: '3056' }, salePrice: 700000, description: 'Studio warehouse conversion, polished concrete, 1 bath.' },
  { id: 35, address: { streetNumber: '55', streetName: 'Nicholson Street', suburb: 'Brunswick', state: 'VIC', postcode: '3056' }, salePrice: 980000, description: 'Spacious 3 bed, open plan, solar panels, EV charger.' },
];

/**
 * Add a new property to the store.
 * @param {{ address: { streetNumber: string, streetName: string, suburb: string, state: string, postcode: string }, salePrice: number, description: string }} data
 * @returns {object} The stored property record
 */
function addProperty({ address, salePrice, description }) {
  // NOTE: use a uuid library (e.g. `uuid`) in production instead of array length
  const id = properties.length + 1;
  const record = { id, address, salePrice, description };
  properties.push(record);
  return record;
}

/**
 * Search properties, optionally filtered by suburb.
 * Each result includes a pricePosition field: 'above' | 'below' | 'equal'
 * relative to the average sale price for properties in the same suburb.
 *
 * Suburb is matched against record.address.suburb (case-insensitive).
 *
 * @param {{ suburb?: string }} options
 * @returns {object[]}
 */
function searchProperties({ suburb } = {}) {
  if(properties.length === 0) {
    return [];
  }
  
  const uniqueSuburbs = [...new Set(properties.map(property => property.address.suburb))];

  const suburbAveragePrices = uniqueSuburbs.map(suburbName => {
    const filteredProperties = properties.filter(p => p.address.suburb.toLowerCase() === suburbName.toLowerCase());
    const averagePrice = filteredProperties.reduce((sum, p) => sum + p.salePrice, 0) / filteredProperties.length;
    return { suburb: suburbName, averagePrice };
  });


  const updatedProperties = properties.map(property => {
    const suburbAveragePrice = suburbAveragePrices.find(s => s.suburb.toLowerCase() === property.address.suburb.toLowerCase());
    return {
      ...property,
      pricePosition: property.salePrice > suburbAveragePrice.averagePrice ? 'above' : property.salePrice < suburbAveragePrice.averagePrice ? 'below' : 'equal'
    };
  });

  if (!suburb) {
    return updatedProperties;
  }
  const filteredProperties = updatedProperties.filter(property => property.address.suburb.toLowerCase() === suburb.toLowerCase());
 
  if (filteredProperties.length === 0) {
    return [];
  }

  return filteredProperties;
}

/**
 * Reset the store (used in tests to ensure isolation between test cases).
 */
function _reset() {
  properties.length = 0;
}

module.exports = { addProperty, searchProperties, _reset };
