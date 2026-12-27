const express = require('express')
const app = express()
app.get('/', (req, res) => res.sendFile('public/index.html', {root: __dirname}))
app.use(express.static(require('node:path').join(__dirname, 'public')))
app.use(express.json({limit:'64kb'}))
app.post('/api/validate', (req,res) => {
  const {id,message} = req.body || {}
  const valid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id)
  if (!valid || typeof message !== 'string' || !message.trim() || message.length > 8000)
    return res.status(400).json({valid:false})
  res.json({valid:true})
})
if (require.main === module) app.listen(3000,'127.0.0.1')
module.exports = app
