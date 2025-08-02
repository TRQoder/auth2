const mongoose = require("mongoose");

async function connectToDB() {
    try {
       await mongoose.connect(process.env.MONGODB_URL);
       console.log("Database connected!");
       
    } catch (error) {
        console.log("unable to connect to database");
    }
}

module.exports = connectToDB