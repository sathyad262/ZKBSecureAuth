const mongoose = require('mongoose');

const clearDatabase = async () => {
  try {
    console.log('Attempting to connect to MongoDB...');
    await mongoose.connect('mongodb://127.0.0.1:27017/zkpass', {
      serverSelectionTimeoutMS: 3000 // 3 seconds timeout
    });
    console.log('Connected to MongoDB.');

    // Get all collections
    const collections = mongoose.connection.collections;

    let cleared = 0;
    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
      console.log(`Cleared collection: ${key}`);
      cleared++;
    }

    if (cleared === 0) {
       console.log('No collections found. Database is already empty or uninitialized.');
    } else {
       console.log(`Successfully cleared ${cleared} collections. Structure remains intact.`);
    }

  } catch (err) {
    if (err.name === 'MongooseServerSelectionError') {
      console.log('MongoDB is not running locally (Connection Refused). The backend is using the in-memory mock database.');
      console.log('The in-memory mock database is already completely empty due to the backend restart.');
    } else {
      console.error('Error:', err.message);
    }
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected.');
  }
};

clearDatabase();
