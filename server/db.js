const mysql = require('mysql2');
const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
const database = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});


async function fetchMovieData(movieTitle, language = 'en') {
    try {
        const langCode = language === 'nl' || language === 'dutch' ? 'nl-NL' : 'en-US'
        const response = await fetch(`${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(movieTitle)}&language=${langCode}`)
        const data = await response.json()
        if (data.results && data.results.length > 0) {
            const tmdbMovie = data.results[0]
            return {
                data: tmdbMovie,
                poster: tmdbMovie.poster_path ? `${TMDB_IMAGE_BASE}${tmdbMovie.poster_path}` : '/images/placeholder-poster.jpg',
                backdrop: tmdbMovie.backdrop_path ? `${TMDB_IMAGE_BASE}${tmdbMovie.backdrop_path}` : null,
                releaseDate: tmdbMovie.release_date || null,
                overview: tmdbMovie.overview || null,
                voteAverage: tmdbMovie.vote_average || null
            }
        }
    } catch (error) {
        console.error('Error fetching movie data:', error)
    }
    return {
        data: null,
        poster: '/images/placeholder-poster.jpg',
        backdrop: null,
        releaseDate: null,
        overview: null,
        voteAverage: null
    }
}

async function saveMovieData(movieId, movieData) {
    const { data, poster, backdrop, releaseDate, overview, voteAverage } = movieData
    console.log('DATA:', movieData)
    await database.query(
        'UPDATE movies SET title = ?, description = ?, poster = ?, backdrop = ?, release_date = ?, vote_average = ? WHERE id = ?',
        [data.title, overview, poster, backdrop, releaseDate, voteAverage, movieId]
    )
}

const db = database.promise()

module.exports = { db, fetchMovieData, saveMovieData }
