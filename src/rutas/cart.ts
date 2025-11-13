import {Router} from "express";
import dotenv from "dotenv";
import {ObjectId} from "mongodb";
import { getDB } from "../mongo";
import { products } from "../rutas/productos"
import { verifyToken, AuthRequest } from "../middlewares/verifyToken";
import { JwtPayload } from "jsonwebtoken";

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
const collectionProductos = ()=> getDB().collection<products>("ProductsMana")

//FUNCION PUT CARRO
router.put("/cart/add",verifyToken, async(req:AuthRequest, res)=>{
  try{
        const {productid,quantity} = req.body as Items;

        const product = await collectionProductos().findOne({ _id: new ObjectId(productid) });
       
        if (!product) {
            return res.status(404).json({ message: "Producto no encontrado" });
        }

        if (product.stock < quantity) {
            return res.status(404).json({ message: "No hay stock suficiente" });
        }

        const userId = req.user?.id

        // console.log(userId)

        if (!userId) {
            return res.status(401).json({ message: "Token inválido" });
        }
    
        // Ver si existe un carrito con el id del usuario (jwt, header Auth)
        // Si existe, actualizas el carrito
        // Si no existe el carrrito, creas uno nuevo
    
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






export default router;