import { Router } from "express";
import { Ingredient } from "../models/index.js";
import checkAuth from "../middlewares/check-auth.js";
import checkAdmin from "../middlewares/check-admin.js";
import handleError from "../utils/handle-error.js";

const router = new Router();

router.use(checkAuth);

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
    try {
        const ingredients = await Ingredient.findAll({
            where: filters,
            ...othersParams
        });
        res.json(ingredients);
    } catch (error) {
        handleError(res, error);
    }
});

router.post('', checkAdmin, async (req, res) => {
    const { id, ...data } = req.body;
    try {
        const ingredient = await Ingredient.create(data);
        res.status(201).json(ingredient);
    } catch (error) {
        handleError(res, error);
    }
});

router.get('/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.sendStatus(422);
    const ingredient = await Ingredient.findByPk(id);

    if (ingredient) return res.json(ingredient);
    res.sendStatus(404);
});

router.patch('/:id', checkAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.sendStatus(422);
    const { id: bodyId, ...data } = req.body;
    try {
        const [nbUpdated, [ingredient]] = await Ingredient.update(data, {
            where: { id },
            returning: true
        });
        if (nbUpdated) return res.json(ingredient);
        res.sendStatus(404);
    } catch (error) {
        handleError(res, error);
    }
});

router.delete('/:id', checkAdmin, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.sendStatus(422);
    const nbDeleted = await Ingredient.destroy({
        where: { id }
    });

    if (nbDeleted) return res.sendStatus(204);
    res.sendStatus(404);
});

export default router;
