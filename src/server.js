require("dotenv").config(); // carrega o .env
const path = require("path");
const express = require("express");

const app = express();
app.use(express.json());

// Serve o frontend (pasta public)
app.use(express.static(path.join(__dirname, "..", "public")));

// Rotas da API
app.use("/api", require("./rotas/publico"));
app.use("/api/cozinha", require("./rotas/cozinha"));
app.use("/api/admin", require("./rotas/admin"));

const porta = process.env.PORT || 3000;
app.listen(porta, () => console.log(`Servidor em http://localhost:${porta}`));
