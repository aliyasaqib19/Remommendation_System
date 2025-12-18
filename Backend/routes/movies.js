const express = require('express');
const router = express.Router();
const { MongoClient, ObjectId } = require('mongodb');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uri = process.env.MONGODB_URI || "mongodb+srv://aliyasaqib019_db_user:iQ2RbAUk9AcKY73f@movies.rvaqitu.mongodb.net/";

// Create uploads directory if it doesn't exist
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for file upload
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'poster-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png|gif|webp/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only image files are allowed!'));
    }
});

// Get all movies
router.get('/', async (req, res) => {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db("movie_recommendation");
        const movies = await db.collection("movies").find({}).toArray();
        res.json(movies);
    } catch (error) {
        res.status(500).json({ message: error.message });
    } finally {
        await client.close();
    }
});

// Get movie ratings/reviews (for admin) - MUST BE BEFORE /:id route
router.get('/:id/reviews', async (req, res) => {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db("movie_recommendation");
        
        const ratings = await db.collection("ratings").find({ movieId: req.params.id }).toArray();
        
        // Get user details for each rating
        const ratingsWithUsers = await Promise.all(ratings.map(async (rating) => {
            let user = null;
            try {
                // Try to find user by ObjectId if userId is valid ObjectId
                if (ObjectId.isValid(rating.userId)) {
                    user = await db.collection("users").findOne({ _id: new ObjectId(rating.userId) });
                }
                // If not found or not valid ObjectId, try finding by email
                if (!user) {
                    user = await db.collection("users").findOne({ email: rating.userId });
                }
            } catch (e) {
                console.error('Error finding user:', e);
            }
            
            return {
                ...rating,
                userName: user ? user.name : 'Unknown User',
                userEmail: user ? user.email : rating.userId
            };
        }));
        
        res.json(ratingsWithUsers);
    } catch (error) {
        console.error('Reviews error:', error);
        res.status(500).json({ message: error.message });
    } finally {
        await client.close();
    }
});

// Get single movie by ID with ratings
router.get('/:id', async (req, res) => {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db("movie_recommendation");
        const movie = await db.collection("movies").findOne({ _id: new ObjectId(req.params.id) });
        
        if (!movie) {
            return res.status(404).json({ message: 'Movie not found' });
        }
        
        // Get ratings for this movie
        const ratings = await db.collection("ratings").find({ movieId: req.params.id }).toArray();
        movie.ratings = ratings;
        movie.averageRating = ratings.length > 0 
            ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
            : 0;
        
        res.json(movie);
    } catch (error) {
        res.status(500).json({ message: error.message });
    } finally {
        await client.close();
    }
});

// Add a new movie with file upload
router.post('/', upload.single('posterFile'), async (req, res) => {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db("movie_recommendation");
        const { title, genre, year, description, poster } = req.body;
        
        let posterUrl = poster || '';
        if (req.file) {
            posterUrl = `http://localhost:3000/uploads/${req.file.filename}`;
        }
        
        const newMovie = {
            title,
            genre,
            year: parseInt(year),
            description: description || '',
            poster: posterUrl,
            createdAt: new Date()
        };
        
        const result = await db.collection("movies").insertOne(newMovie);
        res.status(201).json({ message: 'Movie added successfully', movieId: result.insertedId });
    } catch (error) {
        res.status(500).json({ message: error.message });
    } finally {
        await client.close();
    }
});

// Update a movie
router.put('/:id', upload.single('posterFile'), async (req, res) => {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db("movie_recommendation");
        const { title, genre, year, description, poster } = req.body;
        
        let posterUrl = poster || '';
        if (req.file) {
            posterUrl = `http://localhost:3000/uploads/${req.file.filename}`;
        }
        
        const updateData = {
            title,
            genre,
            year: parseInt(year),
            description: description || '',
            poster: posterUrl,
            updatedAt: new Date()
        };
        
        const result = await db.collection("movies").updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: updateData }
        );
        
        if (result.matchedCount === 0) {
            return res.status(404).json({ message: 'Movie not found' });
        }
        
        res.json({ message: 'Movie updated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    } finally {
        await client.close();
    }
});

// Delete a movie
router.delete('/:id', async (req, res) => {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db("movie_recommendation");
        
        const result = await db.collection("movies").deleteOne({ _id: new ObjectId(req.params.id) });
        
        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Movie not found' });
        }
        
        res.json({ message: 'Movie deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    } finally {
        await client.close();
    }
});

module.exports = router;