require('dotenv').config()
const express = require('express')
const bcrypt = require('bcrypt')
const supabase = require('./config/supabase')

const app = express()
app.use(express.json())

app.post('/signup', async (req, res) => {
  try {
    const { name, email, age, location, password } = req.body

    if (!name || !email || !age || !location || !password) {
      return res.status(400).json({ message: 'All fields are required' })
    }

    const { data: existingUser } = await supabase
      .from('app_users')
      .select('id')
      .eq('email', email)
      .single()

    if (existingUser) {
      return res.status(409).json({ message: 'Email already exists' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const { error } = await supabase.from('app_users').insert([
      {
        name,
        email,
        age,
        location,
        password: hashedPassword
      }
    ])

    if (error) {
      return res.status(500).json({ message: 'Registration failed' })
    }

    res.status(201).json({ message: 'User registered successfully' })
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' })
  }
})

app.get('/myprofile', async (req, res) => {
  try {
    const { name } = req.query

    if (!name) {
      return res.status(400).json({ message: 'Name is required' })
    }

    const { data, error } = await supabase
      .from('app_users')
      .select('id, name, email, age, location')
      .eq('name', name)
      .single()

    if (error || !data) {
      return res.status(404).json({ message: 'User not found' })
    }

    res.json(data)
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' })
  }
})

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`)
})
