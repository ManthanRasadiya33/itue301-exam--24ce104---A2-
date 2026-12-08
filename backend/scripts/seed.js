const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

const hubsData = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Anand CHARUSAT Hub',
    city: 'Anand',
    pincode: '388421',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Surat South Hub',
    city: 'Surat',
    pincode: '395002',
    isOperational: false,
  },
];

const seedHubs = async () => {
  try {
    await connectDB();

    await Hub.deleteMany({});
    const inserted = await Hub.insertMany(hubsData);

    console.log(`Seeded ${inserted.length} hubs successfully:`);
    inserted.forEach((hub) => {
      console.log(` - ${hub.name} (${hub.city} - ${hub.pincode}) | Operational: ${hub.isOperational}`);
    });
  } catch (error) {
    console.error('Error seeding hubs:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedHubs();
