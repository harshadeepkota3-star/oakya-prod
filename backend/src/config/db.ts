// ═══════════════════════════════════════════════════════════════════════════
// DATABASE CONFIGURATION - MongoDB with Mongoose
// ═══════════════════════════════════════════════════════════════════════════

import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
    try {
        const mongoURI = process.env.MONGODB_URI;

        if (!mongoURI) {
            console.error('❌ MONGODB_URI is not defined in environment variables');
            process.exit(1);
        }

        const conn = await mongoose.connect(mongoURI);

        console.log(`✓ MongoDB Connected: ${conn.connection.host}`);
    } catch (error: any) {
        console.error(`❌ Error connecting to MongoDB: ${error.message}`);
        process.exit(1);
    }
};

export default connectDB;
