const express = require('express');
const router = express.Router();
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI || "mongodb+srv://aliyasaqib019_db_user:iQ2RbAUk9AcKY73f@movies.rvaqitu.mongodb.net/";

// Login endpoint - checks MongoDB database
router.post('/login', async (req, res) => {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db("movie_recommendation");
        const { email, password, userType } = req.body;
        
        // Find user in database
        const user = await db.collection("users").findOne({ email, userType });
        
        if (!user) {
            return res.status(401).json({ message: 'User not found. Please sign up first.' });
        }
        
        // Check password
        if (user.password !== password) {
            return res.status(401).json({ message: 'Invalid password' });
        }
        
        // Login successful
        res.json({
            message: 'Login successful',
            user: {
                _id: user._id,
                email: user.email,
                name: user.name,
                userT                git push -u origin mainype: user.userType
            },
            token: 'token-' + Date.now()
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: error.message });
    } finally {
        await client.close();
    }
});

// Signup endpoint - saves to MongoDB
router.post('/signup', async (req, res) => {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db("movie_recommendation");
        const { name, email, password, userType } = req.body;
        
        // Check if user already exists
        const existingUser = await db.collection("users").findOne({ email, userType });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }
        
        // Create new user
        const newUser = {
            name,
            email,
            password, // In production, hash this password!
            userType,
            createdAt: new Date()
        };
        
        const result = await db.collection("users").insertOne(newUser);
        
        res.status(201).json({
            message: 'Signup successful! Please login.',
            user: {
                _id: result.insertedId,
                name,
                email,
                userType
            }
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ message: error.message });
    } finally {
        await client.close();
    }
});

module.exports = router;
