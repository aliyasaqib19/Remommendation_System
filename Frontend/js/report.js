document.addEventListener('DOMContentLoaded', function () {
    const reportList = document.getElementById('reportList');
    const topRatedMovies = [
        { title: 'Inception', rating: 9.8 },
        { title: 'The Dark Knight', rating: 9.7 },
        { title: 'Interstellar', rating: 9.6 },
    ];

    topRatedMovies.forEach(movie => {
        const listItem = document.createElement('li');
        listItem.textContent = `${movie.title} - Rating: ${movie.rating}`;
        reportList.appendChild(listItem);
    });
});