require('dotenv').config()
const express = require('express')
const cors = require('cors')
const app = express()
const port = 3000

app.use(cors())
app.use(express.urlencoded({ extended: true }))
app.use(express.json())

const movieApiRouter = require('./routes/movieApi')
const uploadRouter = require('./routes/upload')
app.use('/api/movies', movieApiRouter)
app.use('/upload', uploadRouter)

app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' })
})

app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err)
    }

    const status = err?.status || 500
    const message = status >= 500 ? 'Internal server error' : (err.message || 'Request failed')
    console.error(err)
    res.status(status).json({ error: message })
})

if (require.main === module) {
    app.listen(port, () => {
        console.log(`Server listening on port ${port}`)
    })
}

module.exports = app
