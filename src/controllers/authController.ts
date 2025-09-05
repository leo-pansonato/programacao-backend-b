import { Request, Response } from "express"
import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"

const JWT_SECRET = process.env.JWT_SECRET || "se é louco";

interface ILoginUser {
    id: number;
    email: string;
    senha: string;
    nome: string;
}

export class AuthController {

    private users: ILoginUser[] = [];

    async signUp(req: Request, res: Response): Promise<Response> {
        const { nome, email, senha } = req.body;

        if (!nome || !email || !senha) {
            return res.status(400).json({
                code: 400,
                message: "Todos os campos são obrigatórios"
            })
        }

        const userExists = this.users.find(user => user.email === email)
        if (userExists) {
            return res.status(400).json({
                code: 409,
                message: "Usuário já existente"
            })
        }

        const senhaHash = await bcrypt.hash(senha, 10);

        const newUser: ILoginUser = {
            id: this.users.length + 1,
            nome,
            email,
            senha: senhaHash
        }

        this.users.push(newUser)

        return res.status(201).json({ message: "Usuário criado com sucesso" });
    }


    async signIn(req: Request, res: Response): Promise<Response> {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({
                code: 400,
                message: "Todos os campos são obrigatórios"
            })
        }

        const userData = this.users.find(user => user.email === email);
        if (!userData) {
            return res.status(400).json({
                code: 401,
                message: "Email ou senha incorretos"
            })
        }

        const isValidHash = await bcrypt.compare(senha, userData.senha);
        if (!isValidHash) {
            return res.status(400).json({
                code: 401,
                message: "Email ou senha incorretos"
            })
        }

        const accessToken = jwt.sign(
            { nome: userData.nome, email: userData.email },
            JWT_SECRET,
            { expiresIn: '1h' }
        )


        return res.status(200).json({
            message: "Acesso autorizado", data: {
                id: userData.id,
                accessToken: accessToken
            }
        });
    }
}