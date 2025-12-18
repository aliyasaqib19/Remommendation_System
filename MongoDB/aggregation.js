const { MongoClient } = require('mongodb');

const uri = "mongodb://localhost:27017";
const client = new MongoClient(uri);

async function aggregateRatings() {
    try {
        await client.connect();
        const db = client.db("movie_recommendation");

        const pipeline = [
            {
                $lookup: {
                    from: "users",
                    localField: "userId",
                    foreignField: "_id",
                    as: "userDetails",
                },
            },
        ];

        const results = await db.collection("ratings").aggregate(pipeline).toArray();
        console.log("Aggregated Ratings:", results);
    } catch (error) {
        console.error("Error in aggregation:", error);
    } finally {
        await client.close();
    }
}

aggregateRatings();