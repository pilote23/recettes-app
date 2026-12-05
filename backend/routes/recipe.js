import { Router } from "express";
import { Recipe } from "../models/index.js";
import checkAuth from "../middlewares/check-auth.js";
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
        const recipes = await Recipe.findAll({
            where: { ...filters, userId: req.user.id },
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

router.get('/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.sendStatus(422);
    const recipe = await Recipe.findOne({
        where: { id, userId: req.user.id }
    });

    if (recipe) return res.json(recipe);
    res.sendStatus(404);
});

router.patch('/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.sendStatus(422);
    const { id: bodyId, userId, ...data } = req.body;
    try {
        const [nbUpdated, [recipe]] = await Recipe.update(data, {
            where: { id, userId: req.user.id },
            returning: true
        });
        if (nbUpdated) return res.json(recipe);
        res.sendStatus(404);
    } catch (error) {
        handleError(res, error);
    }
});

router.delete('/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.sendStatus(422);
    const nbDeleted = await Recipe.destroy({
        where: { id, userId: req.user.id }
    });

    if (nbDeleted) return res.sendStatus(204);
    res.sendStatus(404);
});

export default router;
