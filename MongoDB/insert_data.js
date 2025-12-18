const { MongoClient } = require('mongodb');

const uri = "mongodb+srv://aliyasaqib019_db_user:iQ2RbAUk9AcKY73f@movies.rvaqitu.mongodb.net/";
const client = new MongoClient(uri);

async function insertData() {
    try {
        await client.connect();
        const db = client.db("movie_recommendation");

        const movies = [
            { title: "Inception", genre: "Sci-Fi", year: 2010 },
            { title: "The Dark Knight", genre: "Action", year: 2008 },
            { title: "Interstellar", genre: "Sci-Fi", year: 2014 },
        ];

        const users = [
            { name: "Alice", email: "alice@example.com" },
            { name: "Bob", email: "bob@example.com" },
        ];

        const ratings = [
            { userId: 1, movieId: 1, rating: 5 },
            { userId: 2, movieId: 2, rating: 4 },
        ];

        await db.collection("movies").insertMany(movies);
        await db.collection("users").insertMany(users);
        await db.collection("ratings").insertMany(ratings);

        console.log("Dummy data inserted successfully!");
    } catch (error) {
        console.error("Error inserting data:", error.message);
    } finally {
        await client.close();
    }
}

insertData();