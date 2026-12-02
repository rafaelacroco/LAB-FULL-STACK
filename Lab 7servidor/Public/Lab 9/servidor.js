const express = require('express');
const { MongoClient } = require('mongodb');
const path = require('path');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'Public')));

const client = new MongoClient('mongodb://localhost:27017');
let postsCol;

async function conectar() {
    await client.connect();
    postsCol = client.db('BLOG').collection('posts');
}
conectar();

app.get('/', (req, res) => {
    res.redirect('/projetos.html');
});

app.get('/blog', async (req, res) => {
    const posts = await postsCol.find().toArray();
    res.render('blog', { posts });
});

app.post('/cadastrar', async (req, res) => {
    const { titulo, resumo, conteudo } = req.body;
    await postsCol.insertOne({ titulo, resumo, conteudo });
    res.send(`
        <link rel="stylesheet" href="/style.css">
        <h1>Post Cadastrado</h1>
        <a href="/blog">Home</a>
    `);
});

app.listen(80, () => {
    console.log('Servidor rodando na porta 80');
});