import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config({ path: './.env' });

const testCloudinary = async () => {
    console.log('🔍 Testing Cloudinary configuration...\n');

    console.log('Cloud Name:', process.env.CLOUDINARY_CLOUD_NAME);
    console.log('API Key:', process.env.CLOUDINARY_API_KEY);
    console.log('API Secret:', process.env.CLOUDINARY_API_SECRET ? '***' + process.env.CLOUDINARY_API_SECRET.slice(-4) : 'NOT SET');

    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    try {
        console.log('\n🧪 Testing Cloudinary connection...');
        const result = await cloudinary.api.ping();
        console.log('✅ Cloudinary connection successful!');
        console.log('Response:', result);
        process.exit(0);
    } catch (error) {
        console.error('❌ Cloudinary connection failed:');
        console.error('Error:', error.message);
        console.error('HTTP Code:', error.http_code);
        console.error('\n💡 Possible issues:');
        console.error('1. Cloud name is incorrect');
        console.error('2. API credentials are invalid');
        console.error('3. Account might be disabled');
        process.exit(1);
    }
};

testCloudinary();
