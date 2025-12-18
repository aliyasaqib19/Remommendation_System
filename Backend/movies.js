const express = require('express');
const router = express.Router();
const { MongoClient } = require('mongodb');

const uri = "mongodb+srv://aliyasaqib019_db_user:iQ2RbAUk9AcKY73f@movies.rvaqitu.mongodb.net/";
const client = new MongoClient(uri);

router.post('/', async (req, res) => {
    try {
        await client.connect();
        const db = client.db("movie_recommendation");
        const { title, genre, year } = req.body;

        const newMovie = { title, genre, year };
        await db.collection("movies").insertOne(newMovie);

        res.status(201).json(newMovie);
    } catch (error) {
        console.error("Error saving movie:", error.message);
        res.status(500).json({ error: "Failed to save movie" });
    } finally {
        await client.close();
    }
});

module.exports = router;