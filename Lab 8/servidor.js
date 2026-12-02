const express = require('express');
const path = require('path');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'Public')));

const usuarios = [];

app.get('/', (req, res) => {
    res.redirect('/projetos.html');
});

app.get('/cadastra', (req, res) => {
    res.sendFile(path.join(__dirname, 'Public', 'Cadastro.html'));
});

app.post('/cadastra', (req, res) => {
    const { nome, login, senha } = req.body;
    usuarios.push({ nome, login, senha });
    res.redirect('/login');
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'Public', 'Login.html'));
});

app.post('/login', (req, res) => {
    const { login, senha } = req.body;
    const usuario = usuarios.find(u => u.login === login && u.senha === senha);

    if (usuario) {
        res.render('resposta', { status: 'Login realizado com sucesso! Bem-vindo, ' + usuario.nome });
    } else {
        res.render('resposta', { status: 'Falha no login! Usuário ou senha inválidos.' });
    }
});

app.listen(80, () => {
    console.log('Servidor rodando na porta 80');
});