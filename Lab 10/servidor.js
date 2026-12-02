const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const path = require('path');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

const url = 'mongodb://localhost:27017';
const client = new MongoClient(url);
const dbName = 'concessionaria';

let db;
let usuariosCol;
let carrosCol;

async function conectarBanco() {
    await client.connect();
    db = client.db(dbName);
    usuariosCol = db.collection('Usuarios');
    carrosCol = db.collection('Carros');
    console.log('Conectado ao MongoDB com sucesso!');
}
conectarBanco();

app.get('/', (req, res) => {
    res.redirect('/projetos.html');
});

// ================= ROTAS DE USUÁRIO =================

// 1. Página de cadastro do usuário
app.get('/cadastro', (req, res) => {
    res.render('cadastro', { mensagem: null });
});

app.post('/cadastro', async (req, res) => {
    const { Nome, Login, Senha } = req.body;
    await usuariosCol.insertOne({ Nome, Login, Senha }); // CREATE
    res.redirect('/login');
});

// 2. Página de login de usuário
app.get('/login', (req, res) => {
    res.render('login', { erro: null });
});

app.post('/login', async (req, res) => {
    const { Login, Senha } = req.body;
    const usuario = await usuariosCol.findOne({ Login, Senha }); // READ
    if (usuario) {
        res.redirect('/gerencia');
    } else {
        res.render('login', { erro: 'Login ou senha inválidos!' });
    }
});

// ================= ROTAS DE CARROS =================

// 3. Página de listagem dos carros disponíveis (EJS Dinâmico)
app.get('/carros', async (req, res) => {
    const listaCarros = await carrosCol.find().toArray(); // READ
    res.render('carros', { carros: listaCarros });
});

// 4. Página de gerência dos carros (EJS Dinâmico)
app.get('/gerencia', async (req, res) => {
    const listaCarros = await carrosCol.find().toArray(); // READ
    res.render('gerencia', { carros: listaCarros });
});

// 5. Cadastrar novo carro (CREATE)
app.post('/carros/cadastrar', async (req, res) => {
    const { Marca, Modelo, Ano, Qtde_disponivel } = req.body;
    await carrosCol.insertOne({
        Marca,
        Modelo,
        Ano: parseInt(Ano),
        Qtde_disponivel: parseInt(Qtde_disponivel)
    });
    res.redirect('/gerencia');
});

// 6. Remover carro (DELETE)
app.post('/carros/remover/:id', async (req, res) => {
    const id = req.params.id;
    await carrosCol.deleteOne({ _id: new ObjectId(id) });
    res.redirect('/gerencia');
});

// 7. Atualizar carro - Tela de edição e salvamento (UPDATE)
app.get('/carros/editar/:id', async (req, res) => {
    const id = req.params.id;
    const carro = await carrosCol.findOne({ _id: new ObjectId(id) });
    res.render('editar', { carro });
});

app.post('/carros/atualizar/:id', async (req, res) => {
    const id = req.params.id;
    const { Marca, Modelo, Ano, Qtde_disponivel } = req.body;
    await carrosCol.updateOne(
        { _id: new ObjectId(id) },
        {
            $set: {
                Marca,
                Modelo,
                Ano: parseInt(Ano),
                Qtde_disponivel: parseInt(Qtde_disponivel)
            }
        }
    );
    res.redirect('/gerencia');
});

// 8. Vender carro - Decrementa quantidade se > 0 (UPDATE)
app.post('/carros/vender/:id', async (req, res) => {
    const id = req.params.id;
    const carro = await carrosCol.findOne({ _id: new ObjectId(id) });

    if (carro && carro.Qtde_disponivel > 0) {
        await carrosCol.updateOne(
            { _id: new ObjectId(id) },
            { $inc: { Qtde_disponivel: -1 } }
        );
    }
    res.redirect('/carros');
});

// Servidor rodando na porta 80
app.listen(80, () => {
    console.log('Servidor rodando em http://localhost:80');
});