const mongoose = require('mongoose')
const dotenv = require('dotenv')
dotenv.config()

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log('Database connect Succefully!');
    } catch (error) {
        console.log('Cant connect to database!');
        process.exit(1);
    }
}

module.exports = connectDB