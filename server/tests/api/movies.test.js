import { createRequire } from 'node:module'
import fs from 'node:fs/promises'
import path from 'node:path'
import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const require = createRequire(import.meta.url)
const mockDb = require('./mockDb.js')
const dbModulePath = require.resolve('../../db.js')
const appModulePath = require.resolve('../../app.js')

delete require.cache[dbModulePath]
require.cache[dbModulePath] = {
    id: dbModulePath,
    filename: dbModulePath,
    loaded: true,
    exports: mockDb
}

delete require.cache[appModulePath]
const app = require('../../app.js')
const createdVideoSources = []
const testVideosDir = path.join(process.cwd(), '..', 'client', 'public', 'videos')

describe('Movie API', () => {
    beforeEach(() => {
        mockDb.__resetMockDb()
    })

    afterEach(async () => {
        while (createdVideoSources.length > 0) {
            const source = createdVideoSources.pop()
            if (!source || typeof source !== 'string' || !source.startsWith('/videos/')) {
                continue
            }

            const fileName = decodeURIComponent(source.replace('/videos/', ''))
            const filePath = path.join(testVideosDir, fileName)

            try {
                await fs.unlink(filePath)
            } catch (error) {
                if (error?.code !== 'ENOENT') {
                    throw error
                }
            }
        }
    })

    it('returns the current movie count', async () => {
        const response = await request(app).get('/api/movies/count')

        expect(response.status).toBe(200)
        expect(response.body).toEqual({ count: 2 })
    })

    it('returns 0 when database is empty', async () => {
        mockDb.__resetMockDb([])

        const response = await request(app).get('/api/movies/count')

        expect(response.status).toBe(200)
        expect(response.body).toEqual({ count: 0 })
    })

    it('creates a new movie', async () => {
        const response = await request(app)
            .post('/api/movies')
            .field('title', 'Interstellar')
            .field('language', 'en')
            .attach('media_file', Buffer.from('fake video content'), 'interstellar.mp4')

        expect(response.status).toBe(201)
        expect(response.body.message).toBe('Upload successful')
        expect(response.body.movieId).toBeTypeOf('number')
        expect(response.body.source).toContain('/videos/')
        createdVideoSources.push(response.body.source)
        expect(mockDb.__getMockMovies()).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    title: 'Interstellar',
                    language: 'en'
                })
            ])
        )
    })

    it('fails when title is missing', async () => {
        const response = await request(app)
            .post('/api/movies')
            .send({ language: 'en' })

        expect(response.status).toBe(400)
    })

    it('returns a movie TMDB data', async () => {
        const response = await request(app).get('/api/movies/1')

        expect(response.status).toBe(200)
        expect(response.body).toMatchObject({
            id: 1,
            title: 'Inception',
            language: 'en',
            poster: '/mock-posters/Inception.jpg',
            backdrop: '/mock-backdrops/Inception.jpg',
            releaseDate: '2010-07-16',
            overview: 'Inception overview',
            voteAverage: 8.5
        })
    })

    it('returns 404 for movie that doesn\'t exist', async () => {
        const response = await request(app).get('/api/movies/999')

        expect(response.status).toBe(404)
    })

    it('updates an existing movie', async () => {
        const response = await request(app)
            .put('/api/movies/2')
            .send({
                title: 'Black Book',
                description: 'Updated',
                language: 'en'
            })

        expect(response.status).toBe(200)
        expect(response.body).toEqual({ message: 'Movie updated successfully' })
        expect(mockDb.__getMockMovies()).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: 2,
                    title: 'Black Book',
                    description: 'Updated',
                    language: 'en'
                })
            ])
        )
    })

    it('deletes a movie', async () => {
        const response = await request(app).delete('/api/movies/2')

        expect(response.status).toBe(200)
        expect(response.body).toEqual({ message: 'Movie deleted successfully' })

        const movies = mockDb.__getMockMovies()
        expect(movies).toHaveLength(1)
        expect(movies.find((movie) => movie.id === 2)).toBeUndefined()
    })
})