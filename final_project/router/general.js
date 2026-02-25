const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const doesExist = (username) => {
  return users.some((user) => user.username === username);
};

// Axios instance with a local adapter so route handlers can use promises/async uniformly.
const booksClient = axios.create({
  adapter: async (config) => {
    return {
      data: books,
      status: 200,
      statusText: "OK",
      headers: {},
      config
    };
  }
});

const getBooks = async () => {
  const response = await booksClient.get('/books');
  return response.data;
};

public_users.post("/register", (req,res) => {
   const username = req.body.username;
    const password = req.body.password;

    // Check if both username and password are provided
    if (username && password) {
        // Check if the user does not already exist
        if (!doesExist(username)) {
            // Add the new user to the users array
            users.push({"username": username, "password": password});
            return res.status(200).json({message: "User successfully registered. Now you can login"});
        } else {
            return res.status(404).json({message: "User already exists!"});
        }
    }
    // Return error if username or password is missing
    return res.status(404).json({message: "Unable to register user."});
});

// Get the book list available in the shop
public_users.get('/', (req, res) => {
  getBooks()
    .then((allBooks) => res.status(200).json(allBooks))
    .catch(() => res.status(500).json({ error: 'unable to retrieve books' }));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', async (req, res) => {
  try {
    const allBooks = await getBooks();
    const isbnVar = req.params.isbn;
    const filtered = Object.fromEntries(
      Object.entries(allBooks).filter(([, book]) => book.isbn === isbnVar)
    );

    if (Object.keys(filtered).length > 0) {
      return res.status(200).json(filtered);
    }
    return res.status(404).json({ error: `none found matching criteries ${isbnVar}` });
  } catch (error) {
    return res.status(500).json({ error: 'unable to retrieve books' });
  }
});

// Get book details based on author
public_users.get('/author/:author', async (req, res) => {
  try {
    const allBooks = await getBooks();
    const authorVar = req.params.author;
    const filtered = Object.values(allBooks).filter(
      (book) => book.author.toLowerCase() === authorVar.toLowerCase()
    );

    if (filtered.length > 0) {
      return res.status(200).json(filtered);
    }
    return res.status(404).json({ error: `none found matching criteries ${authorVar}` });
  } catch (error) {
    return res.status(500).json({ error: 'unable to retrieve books' });
  }
});

// Get all books based on title
public_users.get('/title/:title', async (req, res) => {
  try {
    const allBooks = await getBooks();
    const titleVar = req.params.title;
    const filtered = Object.values(allBooks).filter(
      (book) => book.title.toLowerCase() === titleVar.toLowerCase()
    );

    if (filtered.length > 0) {
      return res.status(200).json(filtered);
    }
    return res.status(404).json({ error: `none found matching criteries ${titleVar}` });
  } catch (error) {
    return res.status(500).json({ error: 'unable to retrieve books' });
  }
});

//  Get book review
public_users.get('/review/:isbn', async (req, res) => {
  try {
    const allBooks = await getBooks();
    const isbnVar = req.params.isbn;
    const match = Object.values(allBooks).find((book) => book.isbn === isbnVar);

    if (match) {
      return res.status(200).json(match.reviews || {});
    }
    return res.status(404).json({ error: `none found matching criteries ${isbnVar}` });
  } catch (error) {
    return res.status(500).json({ error: 'unable to retrieve books' });
  }
});

module.exports.general = public_users;
