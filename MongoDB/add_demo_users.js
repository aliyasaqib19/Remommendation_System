const { MongoClient } = require('mongodb');

const uri = "mongodb+srv://aliyasaqib019_db_user:iQ2RbAUk9AcKY73f@movies.rvaqitu.mongodb.net/";
const client = new MongoClient(uri);

async function addDemoUsers() {
    try {
        await client.connect();
        const db = client.db("movie_recommendation");

        // Check if users already exist
        const existingUsers = await db.collection("users").find({}).toArray();
        
        if (existingUsers.length === 0) {
            const demoUsers = [
                {
                    name: "Demo User",
                    email: "user@example.com",
                    password: "password123",
                    userType: "user",
                    createdAt: new Date()
                },
                {
                    name: "Demo Admin",
                    email: "admin@example.com",
                    password: "admin123",
                    userType: "admin",
                    createdAt: new Date()
                }
            ];

            await db.collection("users").insertMany(demoUsers);
            console.log("Demo users added successfully!");
        } else {
            console.log("Users already exist in database");
        }
    } catch (error) {
        console.error("Error adding demo users:", error.message);
    } finally {
        await client.close();
    }
}

addDemoUsers();
