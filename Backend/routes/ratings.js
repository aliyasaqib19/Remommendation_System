const express = require('express');
const router = express.Router();
const { MongoClient, ObjectId } = require('mongodb');

const uri = process.env.MONGODB_URI || "mongodb+srv://aliyasaqib019_db_user:iQ2RbAUk9AcKY73f@movies.rvaqitu.mongodb.net/";

// Get all ratings
router.get('/', async (req, res) => {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db("movie_recommendation");
        const ratings = await db.collection("ratings").find({}).toArray();
        res.json(ratings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    } finally {
        await client.close();
    }
});

// Get user's rating for a specific movie
router.get('/user/:userId/movie/:movieId', async (req, res) => {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db("movie_recommendation");
        const rating = await db.collection("ratings").findOne({
            userId: req.params.userId,
            movieId: req.params.movieId
        });
        
        if (!rating) {
            return res.status(404).json({ message: 'Rating not found' });
        }
        
        res.json(rating);
    } catch (error) {
        res.status(500).json({ message: error.message });
    } finally {
        await client.close();
    }
});

// Add or update a rating
router.post('/', async (req, res) => {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db("movie_recommendation");
        const { userId, movieId, rating } = req.body;
        
        // Check if rating already exists
        const existingRating = await db.collection("ratings").findOne({
            userId,
            movieId
        });
        
        if (existingRating) {
            // Update existing rating
            await db.collection("ratings").updateOne(
                { userId, movieId },
                { $set: { rating: parseInt(rating), updatedAt: new Date() } }
            );
            res.json({ message: 'Rating updated successfully' });
        } else {
            // Insert new rating
            await db.collection("ratings").insertOne({
                userId,
                movieId,
                rating: parseInt(rating),
                createdAt: new Date()
            });
            res.status(201).json({ message: 'Rating added successfully' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    } finally {
        await client.close();
    }
});

module.exports = router;