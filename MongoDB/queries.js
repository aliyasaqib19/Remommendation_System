const { MongoClient } = require('mongodb');

const uri = "mongodb://localhost:27017";
const client = new MongoClient(uri);

async function fetchMovies() {
    try {
        await client.connect();
        const db = client.db("movie_recommendation");

        const movies = await db.collection("movies").find().toArray();
        console.log("Movies:", movies);
    } catch (error) {
        console.error("Error fetching movies:", error);
    } finally {
        await client.close();
    }
}

fetchMovies();