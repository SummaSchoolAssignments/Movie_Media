require('dotenv').config()
const express = require('express')
const path = require('path')
const fs = require('fs')
const multer = require('multer')
const db = require('./db')
const app = express()
const port = 3000

app.set('view engine', 'ejs')
app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(express.static('public'))

const videosDir = path.join(__dirname, 'public', 'videos')
if (!fs.existsSync(videosDir)) {
    fs.mkdirSync(videosDir, { recursive: true })
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, videosDir)
    },
    filename: (req, file, cb) => {
        const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')
        cb(null, `${Date.now()}-${safeName}`)
    }
})

const upload = multer({ storage })

const moviesRouter = require('./routes/movies')
const errorsRouter = require('./routes/errors')
app.use('/movies', moviesRouter)
app.use('/', errorsRouter)

async function getMovieCount() {
    try {
        const [movies] = await db.query('SELECT * FROM movie')
        console.log('Movie count:', movies.length)
        return movies.length
    }
    catch (error) {
        console.error('Database error:', error)
        throw error
    }
}

app.get('/', async (req, res) => {
    try {
        const movieCount = await getMovieCount()
        res.render('index', { movieCount })
    } catch (error) {
        console.error('Error rendering index page:', error)
        res.status(500).send('Error rendering index page')
    }
})

app.get('/upload', (req, res) => {
    res.render('upload')
})

app.post('/upload', upload.single('media_file'), async (req, res) => {
    try {
        const { title, description, language } = req.body
        if (!title) {
            return res.status(400).send('Title is required')
        }

        const uploadedFile = req.file
        if (!uploadedFile) {
            return res.status(400).send('File upload is required')
        }

        const sourceUrl = `/videos/${uploadedFile.filename}`
        const lang = language || 'en'

        await db.query(
            'INSERT INTO movie (title, description, source, language) VALUES (?, ?, ?, ?)',
            [title, description, sourceUrl, lang]
        )
        return res.redirect('/movies')
    } catch (error) {
        console.error('Upload error:', error)
        return res.status(500).send('Upload failed')
    }
})

app.post('/', (req, res) => {
    res.send('Got a POST request')
})

app.put('/', (req, res) => {
    res.send('Got a PUT request')
})

app.delete('/', (req, res) => {
    res.send('Got a DELETE request')
})


app.listen(port)
