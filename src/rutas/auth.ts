import {Router} from "express";
import dotenv from "dotenv";
import {ObjectId} from "mongodb";
import { getDB } from "../mongo";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

dotenv.config();



const router = Router();

const SECRET = process.env.SECRET;

type users= {
    _id?: ObjectId,
    username: string,
    email: string,
    passwordHash: string,
    createdAt: Date
};


const coleccion= ()=> getDB().collection<users>("UserMana");


//FUNCION REGISTER
router.post("/register", async(req,res)=>{
    try{

    const {username, email, passwordHash}= req.body as users;
   
    if (!username || !email || !passwordHash) {
        return res.status(400).json({ message: "Alguno de los campos esta incompleto" });
    }

    if ( typeof username !== "string" ||typeof email !== "string" ||typeof passwordHash !== "string") {
        return res.status(400).json({ message: "Alguno de los campos es incorrecto" });
    }

    const Users= coleccion();
    const existing= await Users.findOne({email});

    if(existing){
        return res.status(409).json({mesagge:"Ya existe un usuario con ese mail :("})
    };

    const passToEncripta= await bcrypt.hash(passwordHash,10);
    await Users.insertOne({username, email, passwordHash: passToEncripta, createdAt: new Date()});
    res.status(201).json({mesagge: "Usuario creado "});


}
catch(err){
    res.status(500).json({message: err})
}
});

//FUNCION LOGIN
router.post("/login", async(req,res) =>{
try{

    const {email, passwordHash}= req.body as users;

    if (!email || !passwordHash) {
        return res.status(400).json({ message: "Missing email or password" });
    }

    const Users= coleccion();
    const user= await Users.findOne({email});

    if(!user){
        return res.status(404).json({mesagge: "No existe un usuario con ese mail :("})
    };

    const passEncriptaYSinEncripta= await bcrypt.compare(passwordHash, user.passwordHash);

    if(!passEncriptaYSinEncripta) return res.status(401).json({mesagge: "Contraseña incorrecta "});

    const token= jwt.sign({id: user._id?.toString()}, SECRET as string, {
        expiresIn: "1h"
    });
    res.status(200).json({message:"Login correcto",token: token});
}
catch(err){
    res.status(500).json({message: err})
}
});

export{
    users
}



export default router;