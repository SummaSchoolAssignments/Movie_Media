const express = require('express')
const fs = require('fs/promises')
const path = require('path')
const { db, fetchMovieData } = require('../db')
const router = express.Router()
const { uploadMovieMiddleware, uploadMovie } = require('../services/movieUpload')

router.get('/', async (req, res) => {
    try {
        const [movies] = await db.query('SELECT * FROM movies')
        const moviesWithPosters = await Promise.all(
            movies.map(async (movie) => {
                const movieData = await fetchMovieData(movie.title, movie.language || 'en')

                return {
                    ...movie,
                    ...movieData
                }
            })
        )
        res.json(moviesWithPosters)
    } catch (error) {
        console.error('Database error:', error)
        res.status(500).json({ error: 'Database error' })
    }
})

router.post('/', uploadMovieMiddleware.single('media_file'), async (req, res) => {
    try {
        return await uploadMovie(req, res)
    } catch (uploadError) {
        console.error('Upload error:', uploadError)
        if (uploadError && uploadError.status) {
            return res.status(uploadError.status).json({ message: uploadError.message })
        }
        return res.status(500).json({ message: uploadError.message || 'Upload failed' })
    }
})

router.get('/count', async (req, res) => {
    try {
        const [movies] = await db.query('SELECT * FROM movies')
        res.json({ count: movies.length });
    } catch (error) {
        res.status(500).json({ error: 'Error getting movie count', details: error })
    }
})

router.put('/:id', async (req, res) => {
    try {
        const movieId = req.params.id
        const { title, description = '', language = 'en' } = req.body

        if (!title || !title.trim()) {
            return res.status(400).json({ error: 'Title is required' })
        }

        const normalizedLanguage = language === 'nl' ? 'nl' : 'en'
        const [result] = await db.query(
            'UPDATE movies SET title = ?, description = ?, language = ? WHERE id = ?',
            [title.trim(), description.trim(), normalizedLanguage, movieId]
        )

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Movie not found' })
        }

        res.json({ message: 'Movie updated successfully' })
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
        const [movie] = await db.query('SELECT * FROM movies WHERE id = ?', [movieId])

        if (!movie || !movie[0]) {
            return res.status(404).send('Movie not found')
        }

        const title = movie[0].title
        const language = movie[0].language || 'en'
        const movieData = await fetchMovieData(title, language)

        res.json({ ...movie[0], ...movieData })
    } catch (error) {
        res.status(500).send('Database error')
    }
})

router.delete('/:id', async (req, res) => {
    try {
        const movieId = req.params.id
        const [movie] = await db.query('SELECT source FROM movies WHERE id = ?', [movieId])

        if (!movie || movie.length === 0) {
            return res.status(404).json({ error: 'Movie not found' })
        }

        const source = movie[0].source
        const [result] = await db.query('DELETE FROM movies WHERE id = ?', [movieId])

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Movie not found' })
        }

        if (typeof source === 'string' && source.startsWith('/videos/')) {
            const fileName = path.basename(decodeURIComponent(source.replace('/videos/', '')))
            const videoPath = path.join(__dirname, '..', '..', 'client', 'public', 'videos', fileName)

            try {
                await fs.unlink(videoPath)
            } catch (fileError) {
                if (fileError.code !== 'ENOENT') {
                    console.error('Video file deletion error:', fileError)
                }
            }
        }

        res.json({ message: 'Movie deleted successfully' })
    } catch (error) {
        console.error('Database error:', error)
        res.status(500).json({ error: 'Database error' })
    }
})

module.exports = router