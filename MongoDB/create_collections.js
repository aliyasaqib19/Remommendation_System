const { MongoClient } = require('mongodb');

const uri = "mongodb+srv://aliyasaqib019_db_user:iQ2RbAUk9AcKY73f@movies.rvaqitu.mongodb.net/";
const client = new MongoClient(uri);
async function createCollections() {
    try {
        await client.connect();
        const db = client.db("movie_recommendation");

        await db.createCollection("movies");
        await db.createCollection("users");
        await db.createCollection("ratings");
        await db.createCollection("recommendations");
        await db.createCollection("genres");
        await db.createCollection("reviews");
        await db.createCollection("staff");

        console.log("Collections created successfully!");
    } catch (error) {
        console.error("Error creating collections:", error.message);
    } finally {
        await client.close();
    }
}

createCollections();