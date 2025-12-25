import { clerkClient } from '@clerk/clerk-sdk-node';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: './.env' });

const setAdminRole = async () => {
    const userId = 'user_37KGCCdSwueGYt9wNg2FuDAIzIK';

    if (!process.env.CLERK_SECRET_KEY) {
        console.error('❌ CLERK_SECRET_KEY is missing in .env file');
        process.exit(1);
    }

    try {
        console.log(`🔍 Fetching user: ${userId}...`);

        const user = await clerkClient.users.getUser(userId);
        console.log(`✅ User found: ${user.firstName} ${user.lastName}`);
        console.log(`   Email: ${user.emailAddresses[0]?.emailAddress}`);
        console.log(`   Current role: ${user.publicMetadata?.role || 'none'}`);

        console.log('\n🔄 Updating user metadata to admin...');
        await clerkClient.users.updateUserMetadata(userId, {
            publicMetadata: {
                role: 'admin',
            },
        });

        console.log('✅ Successfully assigned "admin" role!');
        console.log('\n👉 Please refresh the admin panel page or sign out and sign back in.');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error updating user:', error.message);
        if (error.errors) {
            error.errors.forEach(err => {
                console.error(`   - ${err.longMessage || err.message}`);
            });
        }
        process.exit(1);
    }
};

setAdminRole();
