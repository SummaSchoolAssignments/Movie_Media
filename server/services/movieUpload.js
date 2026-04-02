const path = require('path')
const fs = require('fs')
const multer = require('multer')
const { db } = require('../db')

function getRandomMovieName(originalName) {
    const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, '_')
    return `${Date.now()}-${safeName}`
}

const videosDir = path.join(__dirname, '..', '..', 'client', 'public', 'videos')
fs.mkdirSync(videosDir, { recursive: true })

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, videosDir),
    filename: (req, file, cb) => cb(null, getRandomMovieName(file.originalname))
})

const uploadMovieMiddleware = multer({ storage })

async function saveUploadedMovie({ title, description, language, uploadedFile }) {
    if (!title || !title.trim()) {
        const error = new Error('Title is required')
        error.status = 400
        throw error
    }

    if (!uploadedFile) {
        const error = new Error('File upload is required')
        error.status = 400
        throw error
    }

    const sourceUrl = `/videos/${uploadedFile.filename}`
    const normalizedLanguage = language === 'nl' ? 'nl' : 'en'

    const [insertResult] = await db.query(
        'INSERT INTO movies (title, description, source, language) VALUES (?, ?, ?, ?)',
        [title.trim(), (description || '').trim(), sourceUrl, normalizedLanguage]
    )

    if (!insertResult.insertId) {
        const error = new Error('Failed to save movie to database')
        error.status = 500
        throw error
    }

    return {
        id: insertResult.insertId,
        source: sourceUrl
    }
}

async function uploadMovie(req, res) {
    try {
        if (!req.body?.title || !req.body?.title.trim()) {
            const error = new Error('Title is required')
            error.status = 400
            throw error
        }

        if (!req?.file) {
            const error = new Error('File upload is required')
            error.status = 400
            throw error
        }

        const result = await saveUploadedMovie({
            title: req.body?.title,
            description: req.body?.description,
            language: req.body?.language,
            uploadedFile: req.file
        })

        return res.status(201).json({
            message: 'Upload successful',
            movieId: result.id,
            source: result.source
        })
    } catch (error) {
        if (error.status) {
            return res.status(error.status).json({ message: error.message })
        }

        throw error
    }
}

module.exports = {
    uploadMovieMiddleware,
    saveUploadedMovie,
    uploadMovie
}