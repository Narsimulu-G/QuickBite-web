import { clerkClient } from '@clerk/clerk-sdk-node';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from './src/models/User.js';
import Restaurant from './src/models/Restaurant.js';

// Load environment variables
dotenv.config({ path: './.env' });

const setupRestaurantOwner = async () => {
    const userId = 'user_37KGCCdSwueGYt9wNg2FuDAIzIK';

    if (!process.env.CLERK_SECRET_KEY) {
        console.error('❌ CLERK_SECRET_KEY is missing in .env file');
        process.exit(1);
    }

    if (!process.env.MONGO_URI) {
        console.error('❌ MONGO_URI is missing in .env file');
        process.exit(1);
    }

    try {
        // Connect to MongoDB
        console.log('🔌 Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Update Clerk user to restaurant_owner
        console.log(`\n🔍 Fetching user: ${userId}...`);
        const clerkUser = await clerkClient.users.getUser(userId);
        console.log(`✅ User found: ${clerkUser.firstName} ${clerkUser.lastName}`);
        console.log(`   Email: ${clerkUser.emailAddresses[0]?.emailAddress}`);
        console.log(`   Current role: ${clerkUser.publicMetadata?.role || 'none'}`);

        console.log('\n🔄 Updating user metadata to restaurant_owner...');
        await clerkClient.users.updateUserMetadata(userId, {
            publicMetadata: {
                role: 'restaurant_owner',
            },
        });
        console.log('✅ Successfully assigned "restaurant_owner" role!');

        // Find or create user in MongoDB
        let dbUser = await User.findOne({ clerkId: userId });
        if (!dbUser) {
            dbUser = await User.create({
                clerkId: userId,
                name: `${clerkUser.firstName} ${clerkUser.lastName}`,
                email: clerkUser.emailAddresses[0]?.emailAddress,
                role: 'restaurant_owner'
            });
            console.log('✅ Created user in MongoDB');
        } else {
            dbUser.role = 'restaurant_owner';
            await dbUser.save();
            console.log('✅ Updated user role in MongoDB');
        }

        // Create a sample restaurant
        const existingRestaurant = await Restaurant.findOne({ owner: dbUser._id });
        if (!existingRestaurant) {
            const sampleRestaurant = await Restaurant.create({
                owner: dbUser._id,
                name: "Badri's Kitchen",
                description: "Delicious home-style cooking with authentic flavors",
                image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800",
                phone: "+91 9876543210",
                location: {
                    address: "123 Main Street",
                    city: "Mumbai",
                    pincode: "400001",
                    lat: 19.0760,
                    lng: 72.8777
                },
                cuisine: ["Indian", "North Indian"],
                operatingHours: {
                    open: "09:00",
                    close: "22:00",
                    holidays: []
                },
                deliveryRadius: 5,
                status: "approved",
                isOpen: true
            });
            console.log('✅ Created sample restaurant:', sampleRestaurant.name);
        } else {
            console.log('ℹ️  Restaurant already exists:', existingRestaurant.name);
        }

        console.log('\n👉 Please refresh the restaurant panel page to see the changes.');
        console.log('   (You may need to sign out and sign back in if refresh doesn\'t work)');

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        if (error.errors) {
            error.errors.forEach(err => {
                console.error(`   - ${err.longMessage || err.message}`);
            });
        }
        await mongoose.disconnect();
        process.exit(1);
    }
};

setupRestaurantOwner();
