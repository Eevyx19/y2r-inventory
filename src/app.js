const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const routes = require('./routes')
const { notFound, errorHandler } = require('./middlewares/errorHandler')

const app = express()

app.use(helmet())

app.use(cors())
app.use(express.json())

app.use('/api', routes)

app.use(notFound)
app.use(errorHandler)

module.exports = app