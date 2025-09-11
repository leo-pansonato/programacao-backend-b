import dotenv from 'dotenv';
dotenv.config();

import express from "express";
import swaggerUi from "swagger-ui-express";

import { swaggerSpec } from './config/swagger';
import alunoRouter from "./routes/alunoRoute";
import authRouter from "./routes/authRoute";

const { SERVER_PORT = '3000' } = process.env;
const port = SERVER_PORT;
const app = express();
app.use(express.json());

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/aluno", alunoRouter);
app.use("/auth", authRouter);

app.listen(port, () => {
    console.log(`API Server rodando no http://localhost:${port}`);
});

