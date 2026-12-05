import { Router } from "express";
import { Op } from "sequelize";
import { Recipe, Ingredient, RecipeIngredient } from "../models/index.js";
import checkAuth from "../middlewares/check-auth.js";
import handleError from "../utils/handle-error.js";

const router = new Router();

router.use(checkAuth);

function canRead(user, recipe) {
    return user.role === "ADMIN" || recipe.userId === user.id || recipe.isPublic;
}

function canWrite(user, recipe) {
    return user.role === "ADMIN" || recipe.userId === user.id;
}

async function loadRecipe(req, res, next) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.sendStatus(422);
    const recipe = await Recipe.findByPk(id);
    if (!recipe) return res.sendStatus(404);
    req.recipe = recipe;
    next();
}

router.get('', async (req, res) => {
    const { page, itemsPerPage = 10, sort, ...filters } = req.query;
    const othersParams = {};
    if (page) {
        othersParams.offset = (Number(page) - 1) * Number(itemsPerPage);
        othersParams.limit = Number(itemsPerPage);
    }
    if (sort) {
        const direction = sort[0] === "-" ? 'DESC' : 'ASC';
        const key = sort[0] === "-" ? sort.slice(1) : sort;
        othersParams.order = [[key, direction]];
    }
    const where = { ...filters };
    if (req.user.role !== "ADMIN") {
        where[Op.or] = [{ userId: req.user.id }, { isPublic: true }];
    }
    try {
        const recipes = await Recipe.findAll({
            where,
            ...othersParams
        });
        res.json(recipes);
    } catch (error) {
        handleError(res, error);
    }
});

// POST => création, le propriétaire est toujours l'utilisateur connecté
router.post('', async (req, res) => {
    const { id, userId, ...data } = req.body;
    try {
        const recipe = await Recipe.create({ ...data, userId: req.user.id });
        res.status(201).json(recipe);
    } catch (error) {
        handleError(res, error);
    }
});

router.get('/:id', loadRecipe, (req, res) => {
    if (!canRead(req.user, req.recipe)) return res.sendStatus(403);
    res.json(req.recipe);
});

router.patch('/:id', loadRecipe, async (req, res) => {
    if (!canWrite(req.user, req.recipe)) return res.sendStatus(403);
    const { id, userId, ...data } = req.body;
    try {
        await req.recipe.update(data);
        res.json(req.recipe);
    } catch (error) {
        handleError(res, error);
    }
});

router.delete('/:id', loadRecipe, async (req, res) => {
    if (!canWrite(req.user, req.recipe)) return res.sendStatus(403);
    await req.recipe.destroy();
    res.sendStatus(204);
});

router.get('/:id/ingredients', loadRecipe, async (req, res) => {
    if (!canRead(req.user, req.recipe)) return res.sendStatus(403);
    const ingredients = await req.recipe.getIngredients();
    res.json(ingredients.map(ingredient => ({
        id: ingredient.id,
        name: ingredient.name,
        quantity: ingredient.RecipeIngredient.quantity
    })));
});

router.post('/:id/ingredients', loadRecipe, async (req, res) => {
    if (!canWrite(req.user, req.recipe)) return res.sendStatus(403);
    const { ingredientId, quantity } = req.body;
    const ingredient = await Ingredient.findByPk(Number(ingredientId));
    if (!ingredient) return res.status(422).json({ ingredientId: ["Veuillez choisir un ingrédient"] });
    const exists = await RecipeIngredient.findOne({
        where: { recipeId: req.recipe.id, ingredientId: ingredient.id }
    });
    if (exists) return res.status(422).json({ ingredientId: ["Cet ingrédient est déjà dans la recette"] });
    try {
        await RecipeIngredient.create({
            recipeId: req.recipe.id,
            ingredientId: ingredient.id,
            quantity
        });
        res.status(201).json({ id: ingredient.id, name: ingredient.name, quantity });
    } catch (error) {
        handleError(res, error);
    }
});

router.delete('/:id/ingredients/:ingredientId', loadRecipe, async (req, res) => {
    if (!canWrite(req.user, req.recipe)) return res.sendStatus(403);
    const ingredientId = Number(req.params.ingredientId);
    if (!Number.isInteger(ingredientId)) return res.sendStatus(422);
    const nbDeleted = await RecipeIngredient.destroy({
        where: { recipeId: req.recipe.id, ingredientId }
    });
    if (nbDeleted) return res.sendStatus(204);
    res.sendStatus(404);
});

export default router;
