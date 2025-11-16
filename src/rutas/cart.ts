import {Router} from "express";
import dotenv from "dotenv";
import {ObjectId} from "mongodb";
import { getDB } from "../mongo";
import { products } from "../rutas/productos"
import { verifyToken, AuthRequest } from "../middlewares/verifyToken";
import {users} from "../rutas/auth"

dotenv.config();
const router = Router();


interface Items{
    productid: ObjectId,
    quantity: number
}

type carts= {
    _id?: ObjectId,
    userId: ObjectId,
    items: Items[]
}

const coleccionCarrito= ()=> getDB().collection<carts>("CarritoMana");
const collectionProductos = ()=> getDB().collection<products>("ProductsMana");
const coleccion= ()=> getDB().collection<users>("UserMana");

//FUNCION PUT CARRO
router.put("/add",verifyToken, async(req:AuthRequest, res)=>{
  try{
        const {productid,quantity} = req.body as Items;

        if (!productid || !quantity) {
            return res.status(400).json({ message: "Falta un campo" });
        }

        if (typeof quantity !== "number" || quantity <= 0) {
            return res.status(400).json({ message: "La cantidad no es valida" });
        }

        const product = await collectionProductos().findOne({ _id: new ObjectId(productid) });
       
        if (!product) {
            return res.status(404).json({ message: "Producto no encontrado" });
        }

        if (product.stock < quantity) {
            return res.status(400).json({ message: "No hay stock suficiente" });
        }

        const userUsername = req.user
        const _user= await coleccion().findOne({username: userUsername});
        const userId=_user?._id;

        if (!userId) {
            return res.status(401).json({ message: "Token inválido" });
        }
    
    
        const carrito = await coleccionCarrito().findOne({
            userId: new ObjectId(userId)
        })

        if (!carrito){
            const nuevoCarro: carts={
                userId: new ObjectId(userId),
                items: [{
                    productid: new ObjectId(productid),
                    quantity
                }]
            };
            await coleccionCarrito().insertOne(nuevoCarro);
            return res.status(201).json(nuevoCarro);
        }else{
            const indice= carrito.items.findIndex(item => item.productid.equals(product._id));

            if(indice>-1){
                carrito.items[indice].quantity += quantity;
            }else{
                carrito.items.push({productid: product._id,quantity});
            }

            await coleccionCarrito().updateOne(
                { userId: new ObjectId(userId)},
                {$set: {items: carrito.items}}
            )

            return res.status(200).json({carrito: carrito})
        }

    }catch(err){
        res.status(500).json({message: err})
    }

});

//FUNCION GET CARRO
router.get("/", verifyToken, async(req:AuthRequest,res)=>{
    try{
        const userUsername = req.user;
        const _user= await coleccion().findOne({username: userUsername});
        const userId=_user?._id;

        if (!userId) {
            return res.status(401).json({ message: "Token inválido" });
        }

        const carrito= await coleccionCarrito().findOne({userId: new ObjectId(userId) });
        if (!carrito) {
            return res.status(401).json({ message: "Carro no existente" });
        }
        res.status(200).json({carrito});
    
    }catch(err){
        res.status(500).json({message: err})
    }
});




export default router;