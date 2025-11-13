import {Router} from "express";
import dotenv from "dotenv";
import {ObjectId} from "mongodb";
import { getDB } from "../mongo";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { verifyToken, AuthRequest } from "../middlewares/verifyToken";

dotenv.config();
const router = Router();


type products={
    _id?: ObjectId,
    name: string,
    description: string,
    price: number,
    stock: number,
    createdAt: Date
};

const coleccion= ()=> getDB().collection<products>("ProductsMana");
let productos: products[]=[];

//FUNCION POST PRODUCTOS
router.post("/products", verifyToken, async(req:AuthRequest, res)=>{
try{
    const {name, description, price,stock} =req.body as products;

    const productos= await coleccion();

    productos.insertOne({name, description,price,stock,createdAt: new Date()});
    res.status(201).json({mesagge: "Producto creado", producto: productos});

}catch(err){
    res.status(500).json({message: err})
}
});

//FUNCION GET PRODUCTOS
router.get("/products", async(req,res)=>{
    try{
        
        res.status(200).json({message: "Estos son los productos", productos: productos})

    }catch(err){
        res.status(500).json({message: err})
    }
});

export default router;

export {
    products
}