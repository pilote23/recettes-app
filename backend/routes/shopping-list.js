import { Router } from "express";
import { Op } from "sequelize";
import { ShoppingList, Ingredient, ShoppingListIngredient } from "../models/index.js";
import checkAuth from "../middlewares/check-auth.js";
import handleError from "../utils/handle-error.js";

const router = new Router();

router.use(checkAuth);

function canRead(user, shoppingList) {
    return user.role === "ADMIN" || shoppingList.userId === user.id || shoppingList.isPublic;
}

function canWrite(user, shoppingList) {
    return user.role === "ADMIN" || shoppingList.userId === user.id;
}

async function loadShoppingList(req, res, next) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.sendStatus(422);
    const shoppingList = await ShoppingList.findByPk(id);
    if (!shoppingList) return res.sendStatus(404);
    req.shoppingList = shoppingList;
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
        const shoppingLists = await ShoppingList.findAll({
            where,
            ...othersParams
        });
        res.json(shoppingLists);
    } catch (error) {
        handleError(res, error);
    }
});

router.post('', async (req, res) => {
    const { id, userId, ...data } = req.body;
    try {
        const shoppingList = await ShoppingList.create({ ...data, userId: req.user.id });
        res.status(201).json(shoppingList);
    } catch (error) {
        handleError(res, error);
    }
});

router.get('/:id', loadShoppingList, (req, res) => {
    if (!canRead(req.user, req.shoppingList)) return res.sendStatus(403);
    res.json(req.shoppingList);
});

router.patch('/:id', loadShoppingList, async (req, res) => {
    if (!canWrite(req.user, req.shoppingList)) return res.sendStatus(403);
    const { id, userId, ...data } = req.body;
    try {
        await req.shoppingList.update(data);
        res.json(req.shoppingList);
    } catch (error) {
        handleError(res, error);
    }
});

router.delete('/:id', loadShoppingList, async (req, res) => {
    if (!canWrite(req.user, req.shoppingList)) return res.sendStatus(403);
    await req.shoppingList.destroy();
    res.sendStatus(204);
});

// Sous-ressource : ingrédients d'une liste de courses
router.get('/:id/ingredients', loadShoppingList, async (req, res) => {
    if (!canRead(req.user, req.shoppingList)) return res.sendStatus(403);
    const ingredients = await req.shoppingList.getIngredients();
    res.json(ingredients.map(ingredient => ({
        id: ingredient.id,
        name: ingredient.name,
        quantity: ingredient.ShoppingListIngredient.quantity
    })));
});

router.post('/:id/ingredients', loadShoppingList, async (req, res) => {
    if (!canWrite(req.user, req.shoppingList)) return res.sendStatus(403);
    const { ingredientId, quantity } = req.body;
    const ingredient = await Ingredient.findByPk(Number(ingredientId));
    if (!ingredient) return res.status(422).json({ ingredientId: ["Veuillez choisir un ingrédient"] });
    const exists = await ShoppingListIngredient.findOne({
        where: { shoppingListId: req.shoppingList.id, ingredientId: ingredient.id }
    });
    if (exists) return res.status(422).json({ ingredientId: ["Cet ingrédient est déjà dans la liste"] });
    try {
        await ShoppingListIngredient.create({
            shoppingListId: req.shoppingList.id,
            ingredientId: ingredient.id,
            quantity
        });
        res.status(201).json({ id: ingredient.id, name: ingredient.name, quantity });
    } catch (error) {
        handleError(res, error);
    }
});

router.delete('/:id/ingredients/:ingredientId', loadShoppingList, async (req, res) => {
    if (!canWrite(req.user, req.shoppingList)) return res.sendStatus(403);
    const ingredientId = Number(req.params.ingredientId);
    if (!Number.isInteger(ingredientId)) return res.sendStatus(422);
    const nbDeleted = await ShoppingListIngredient.destroy({
        where: { shoppingListId: req.shoppingList.id, ingredientId }
    });
    if (nbDeleted) return res.sendStatus(204);
    res.sendStatus(404);
});

export default router;
