const express = require('express')
const router = express.Router()

// router.use((req, res) => {
//     res.status(404).send("Sorry can't find that!")
// })

router.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(500).send('Something broke!')
})

module.exports = router