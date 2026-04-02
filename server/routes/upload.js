const express = require('express')
const router = express.Router()
const { uploadMovieMiddleware, uploadMovie } = require('../services/movieUpload')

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

module.exports = router
