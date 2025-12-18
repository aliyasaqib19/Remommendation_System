const express = require('express');
const router = express.Router();
const { MongoClient, ObjectId } = require('mongodb');

const uri = process.env.MONGODB_URI || "mongodb+srv://aliyasaqib019_db_user:iQ2RbAUk9AcKY73f@movies.rvaqitu.mongodb.net/";

// Get user's my list
router.get('/:userId', async (req, res) => {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db("movie_recommendation");
        
        const myList = await db.collection("mylist").find({ userId: req.params.userId }).toArray();
        
        // Get full movie details for each item in list
        const moviesInList = await Promise.all(myList.map(async (item) => {
            const movie = await db.collection("movies").findOne({ _id: new ObjectId(item.movieId) });
            return movie;
        }));
        
        res.json(moviesInList.filter(m => m !== null));
    } catch (error) {
        res.status(500).json({ message: error.message });
    } finally {
        await client.close();
    }
});

// Add movie to my list
router.post('/', async (req, res) => {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db("movie_recommendation");
        const { userId, movieId } = req.body;
        
        // Check if already in list
        const existing = await db.collection("mylist").findOne({ userId, movieId });
        if (existing) {
            return res.status(400).json({ message: 'Movie already in your list' });
        }
        
        const listItem = {
            userId,
            movieId,
            addedAt: new Date()
        };
        
        await db.collection("mylist").insertOne(listItem);
        res.status(201).json({ message: 'Added to My List' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    } finally {
        await client.close();
    }
});

// Remove movie from my list
router.delete('/', async (req, res) => {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db("movie_recommendation");
        const { userId, movieId } = req.body;
        
        const result = await db.collection("mylist").deleteOne({ userId, movieId });
        
        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Movie not found in your list' });
        }
        
        res.json({ message: 'Removed from My List' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    } finally {
        await client.close();
    }
});

module.exports = router;
