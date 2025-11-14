import {Router} from "express";
import dotenv from "dotenv";
import {ObjectId} from "mongodb";
import { getDB } from "../mongo";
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
router.post("/", verifyToken, async(req:AuthRequest, res)=>{
try{
    const {name, description, price,stock} =req.body as products;

    if (!name || !description || price === undefined || stock === undefined) {
        return res.status(400).json({ message: "Invalid JSON body" });
    }

    if (typeof name !== "string" || typeof description !== "string") {
        return res.status(400).json({ message: "La descripcion o el nombre esta mal" });
    }

    if (typeof price !== "number" || price < 0) {
        return res.status(400).json({ message: "Precio invalido" });
    }

    if (typeof stock !== "number" || stock < 0) {
        return res.status(400).json({ message: "Stock invalido" });
    }

    const productos= coleccion();

    productos.insertOne({name, description,price,stock,createdAt: new Date()});
    res.status(200).json({ producto: productos});

}catch(err){
    res.status(500).json({message: err})
}
});

//FUNCION GET PRODUCTOS
router.get("/", async(req,res)=>{
    try{
        const productos=  coleccion();
        const result= await productos.find().toArray();
        res.status(200).json({message: "Estos son los productos", Productos: result})

    }catch(err){
        res.status(500).json({message: err})
    }
});

export default router;

export {
    products
}