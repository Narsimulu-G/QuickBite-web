import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config({ path: './.env' });

const dropGeospatialIndex = async () => {
    if (!process.env.MONGO_URI) {
        console.error('❌ MONGO_URI is missing in .env file');
        process.exit(1);
    }

    try {
        console.log('🔌 Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        const db = mongoose.connection.db;
        const collection = db.collection('restaurants');

        console.log('\n📋 Listing current indexes...');
        const indexes = await collection.indexes();
        console.log('Current indexes:', indexes.map(idx => idx.name));

        // Drop the problematic geospatial index
        try {
            await collection.dropIndex('location_2dsphere');
            console.log('✅ Successfully dropped location_2dsphere index');
        } catch (error) {
            if (error.code === 27) {
                console.log('ℹ️  Index location_2dsphere does not exist (already removed)');
            } else {
                throw error;
            }
        }

        console.log('\n📋 Remaining indexes:');
        const remainingIndexes = await collection.indexes();
        console.log(remainingIndexes.map(idx => idx.name));

        console.log('\n✅ Database cleanup complete!');
        console.log('👉 You can now create restaurants without errors.');

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        await mongoose.disconnect();
        process.exit(1);
    }
};

dropGeospatialIndex();
