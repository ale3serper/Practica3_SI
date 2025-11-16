import { connectToMongoDB } from "./mongo";
import express from "express";
import rutillas from "./rutas/auth";
import rutaProducto from "./rutas/productos";
import rutasCarro from "./rutas/cart";

import dotenv from "dotenv";
dotenv.config();



connectToMongoDB();
const app = express();
app.use(express.json());


app.use("/api/auth", rutillas);
app.use("/api/products",rutaProducto);
app.use("/api/cart",rutasCarro);


app.listen(3000, ()=> console.log("el API comenzo en el puerto 3000"));