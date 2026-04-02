const express = require('express')
const { db } = require('../db')
const router = express.Router()

const TMDB_API_KEY = process.env.TMDB_API_KEY
const TMDB_BASE_URL = 'https://api.themoviedb.org/3'
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500'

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
    await db.query(
        'UPDATE movies SET title = ?, description = ?, poster = ?, backdrop = ?, release_date = ?, vote_average = ? WHERE id = ?',
        [data.title, overview, poster, backdrop, releaseDate, voteAverage, movieId]
    )
}

router.get('/', async (req, res) => {
    try {
        const [movies] = await db.query('SELECT * FROM movies')
        const moviesWithPosters = await Promise.all(
            movies.map(async (movie) => {
                const movieData = await fetchMovieData(movie.title, movie.language || 'en')
                await saveMovieData(movie.id, movieData)

                return {
                    ...movie,
                    ...movieData
                }
            })
        )
        res.render('movies/index', { movies: moviesWithPosters })
    } catch (error) {
        console.error('Database error:', error)
        res.status(500).json({ error: 'Database error', details: error.message })
    }
})

router.get('/show/:id', async (req, res) => {
    try {
        const movieId = req.params.id
        const [movie] = await db.query('SELECT * FROM movies WHERE id = ?', [movieId])
        if (movie && movie[0]) {
            const tmdbData = await fetchMovieData(movie[0].title, movie[0].language || 'en')
            await saveMovieData(movie[0].id, tmdbData)
            res.render('movies/show', { movie: { ...movie[0], ...tmdbData } })
        } else {
            res.render('movies/show', { movie: null })
        }
    } catch (error) {
        res.status(500).json({ error: 'Database error', details: error.message })
    }
})

module.exports = router