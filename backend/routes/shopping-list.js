import { Router } from "express";
import { Op } from "sequelize";
import { ShoppingList } from "../models/index.js";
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

export default router;
