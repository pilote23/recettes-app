import { Router } from "express";
import userRouter from "./user.js";
import securityRouter from "./security.js";
import recipeRouter from "./recipe.js";
import ingredientRouter from "./ingredient.js";

const router = new Router();

router.use('/users', userRouter);
router.use('/security', securityRouter);
router.use('/recipes', recipeRouter);
router.use('/ingredients', ingredientRouter);

export default router;
