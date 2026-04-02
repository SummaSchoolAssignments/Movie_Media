const defaultMovies = () => ([
    {
        id: 1,
        title: 'Inception',
        description: 'Dream heist',
        language: 'en',
        source: null
    },
    {
        id: 2,
        title: 'Zwartboek',
        description: 'Resistance thriller',
        language: 'nl',
        source: '/videos/black-book.mp4'
    }
])

let movies = defaultMovies()
let nextId = 3

function cloneMovies() {
    return movies.map((movie) => ({ ...movie }))
}

function resetMockDb(seed = defaultMovies()) {
    movies = seed.map((movie) => ({ ...movie }))
    nextId = movies.reduce((maxId, movie) => Math.max(maxId, Number(movie.id) || 0), 0) + 1
}

function getMockMovies() {
    return cloneMovies()
}

function fetchMovieData(title, language = 'en') {
    return {
        data: { title },
        poster: `/mock-posters/${encodeURIComponent(title)}.jpg`,
        backdrop: `/mock-backdrops/${encodeURIComponent(title)}.jpg`,
        releaseDate: language === 'nl' ? '2006-09-14' : '2010-07-16',
        overview: `${title} overview`,
        voteAverage: 8.5
    }
}

async function query(sql, params = []) {
    if (sql === 'SELECT * FROM movies') {
        return [cloneMovies()]
    }

    if (sql === 'SELECT * FROM movies WHERE id = ?') {
        const movieId = Number(params[0])
        return [cloneMovies().filter((movie) => Number(movie.id) === movieId)]
    }

    if (sql === 'SELECT source FROM movies WHERE id = ?') {
        const movieId = Number(params[0])
        return [cloneMovies().filter((movie) => Number(movie.id) === movieId).map(({ source }) => ({ source }))]
    }

    if (sql === 'INSERT INTO movies (title, description, source, language) VALUES (?, ?, ?, ?)') {
        const [title, description, source, language] = params

        const newMovie = {
            id: nextId++,
            title,
            description,
            language,
            source
        }

        movies.push(newMovie)

        return [{ insertId: newMovie.id, affectedRows: 1 }]
    }

    if (sql === 'UPDATE movies SET title = ?, description = ?, language = ? WHERE id = ?') {
        const [title, description, language, movieId] = params
        const movie = movies.find((movie) => Number(movie.id) === Number(movieId))
        if (!movie) return [{ affectedRows: 0 }]

        movie.title = title
        movie.description = description
        movie.language = language
        return [{ affectedRows: 1 }]
    }

    if (sql === 'DELETE FROM movies WHERE id = ?') {
        const movieId = Number(params[0])
        const index = movies.findIndex((movie) => Number(movie.id) === movieId)

        if (index === -1) return [{ affectedRows: 0 }]

        movies.splice(index, 1)
        return [{ affectedRows: 1 }]
    }

    throw new Error(`Unhandled mock query: ${sql}`)
}

module.exports = {
    db: { query },
    fetchMovieData,
    __resetMockDb: resetMockDb,
    __getMockMovies: getMockMovies
}