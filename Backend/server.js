const express = require('express');
const app = express();
const port = 3000;
const cors = require('cors');
const path = require('path');

const moviesRouter = require('./routes/movies');
const usersRouter = require('./routes/users');
const ratingsRouter = require('./routes/ratings');
const recommendationsRouter = require('./routes/recommendations');
const authRouter = require('./routes/auth');
const mylistRouter = require('./routes/mylist');

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/auth', authRouter);
app.use('/movies', moviesRouter); 
app.use('/ratings', ratingsRouter);
app.use('/recommendations', recommendationsRouter);
app.use('/mylist', mylistRouter);

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});