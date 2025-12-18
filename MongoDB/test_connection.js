const { MongoClient } = require('mongodb');

const uri = "mongodb+srv://aliyasaqib019_db_user:iQ2RbAUk9AcKY73f@movies.rvaqitu.mongodb.net/";
const client = new MongoClient(uri);

async function testConnection() {
    try {
        await client.connect();
        console.log("Connected to MongoDB Atlas successfully!");
    } catch (error) {
        console.error("Connection failed:", error.message);
    } finally {
        await client.close();
    }
}

testConnection();
