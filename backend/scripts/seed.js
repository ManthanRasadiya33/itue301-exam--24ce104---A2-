const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const Parcel = require('../models/Parcel');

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

const seedDatabase = async () => {
  try {
    await connectDB();

    await Parcel.deleteMany({});
    await Hub.deleteMany({});
    await Customer.deleteMany({});

    const insertedHubs = await Hub.insertMany(hubsData);
    console.log(`Seeded ${insertedHubs.length} hubs into collection "Hub":`);
    insertedHubs.forEach((hub) => {
      console.log(` - ${hub.name} (${hub.city} - ${hub.pincode}) | Operational: ${hub.isOperational}`);
    });

    const customerPasswordHash = await bcrypt.hash('customer123', 10);
    const agentPasswordHash = await bcrypt.hash('agent123', 10);

    const testCustomer = await Customer.create({
      name: 'Aarav Patel',
      email: 'customer@swiftparcel.com',
      password: customerPasswordHash,
      phone: '9876543210',
      role: 'customer',
    });

    const testAgent = await Customer.create({
      name: 'Riya Shah',
      email: 'agent@swiftparcel.com',
      password: agentPasswordHash,
      phone: '9876500000',
      role: 'agent',
    });

    console.log(`Seeded users into collection "Customer":`);
    console.log(` - Customer: ${testCustomer.email} (role: ${testCustomer.role})`);
    console.log(` - Agent: ${testAgent.email} (role: ${testAgent.role})`);

    // Seed one sample parcel (2 kg express = (50 + 20*2) * 1.5 = 135)
    const sampleParcel = await Parcel.create({
      trackingId: `SP${Date.now()}1001`,
      customerId: testCustomer._id,
      originHubId: insertedHubs[0]._id,
      destinationCity: 'Mumbai',
      weightKg: 2,
      serviceType: 'express',
      charge: 135,
      status: 'booked',
    });

    console.log(`Seeded sample parcel into collection "Parcel":`);
    console.log(` - ${sampleParcel.trackingId} -> ${sampleParcel.destinationCity} (₹${sampleParcel.charge}, ${sampleParcel.status})`);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();
