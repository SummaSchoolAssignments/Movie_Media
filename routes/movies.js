const express = require('express')
const db = require('../db')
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

router.get('/', async (req, res) => {
    try {
        const [movies] = await db.query('SELECT * FROM movie')
        const moviesWithPosters = await Promise.all(
            movies.map(async (movie) => ({
                ...movie,
                ... (await fetchMovieData(movie.title, movie.language || 'en'))
            }))
        )
        res.render('movies/index', { movies: moviesWithPosters })
    } catch (error) {
        console.error('Database error:', error)
        res.status(500).send('Database error')
    }
})

router.post('/', async (req, res) => {
    try {
        const { title, language } = req.body
        if (!title) {
            return res.status(400).json({ error: 'Title is required' })
        }
        const lang = language || 'en'
        await db.query('INSERT INTO movie (title, language) VALUES (?, ?)', [title, lang])
        res.status(201).json({ message: 'Movie added successfully' })
    } catch (error) {
        console.error('Database error:', error)
        res.status(500).json({ error: 'Database error' })
    }
})

router.get('/json', async (req, res) => {
    try {
        const [movies] = await db.query('SELECT * FROM movie')
        res.json(movies)
    } catch (error) {
        console.error('Database error:', error)
        res.status(500).json({ error: 'Database error' })
    }
})

router.get('/show/:id', async (req, res) => {
    try {
        const movieId = req.params.id
        const [movie] = await db.query('SELECT * FROM movie WHERE id = ?', [movieId])
        if (movie && movie[0]) {
            const tmdbData = await fetchMovieData(movie[0].title, movie[0].language || 'en')
            res.render('movies/show', { movie: { ...movie[0], ...tmdbData } })
        } else {
            res.render('movies/show', { movie: null })
        }
    } catch (error) {
        console.error('Database error:', error)
        res.status(500).send('Database error')
    }
})

router.put('/:id', async (req, res) => {
    try {
        const movieId = req.params.id
        const { title, language } = req.body
        if (!title) {
            return res.status(400).json({ error: 'Title is required' })
        }
        const lang = language || 'en'
        await db.query('UPDATE movie SET title = ?, language = ? WHERE id = ?', [title, lang, movieId])
        res.json({ message: 'Movie updated successfully' })
    } catch (error) {
        console.error('Database error:', error)
        res.status(500).json({ error: 'Database error' })
    }
})

router.delete('/:id', async (req, res) => {
    try {
        const movieId = req.params.id
        await db.query('DELETE FROM movie WHERE id = ?', [movieId])
        res.json({ message: 'Movie deleted successfully' })
    } catch (error) {
        console.error('Database error:', error)
        res.status(500).json({ error: 'Database error' })
    }
})

router.get('/:id', async (req, res) => {
    if (req.params.id === '0') {
        res.send('movies id 0')
        return
    }
    try {
        const movieId = req.params.id
        const [movie] = await db.query('SELECT * FROM movie WHERE id = ?', [movieId])

        const title = movie[0].title
        const language = movie[0].language || 'en'
        const movieData = await fetchMovieData(title, language)

        res.json({ ...movie[0], ...movieData })
    } catch (error) {
        console.error('Database error:', error)
        res.status(500).send('Database error')
    }

})

module.exports = router