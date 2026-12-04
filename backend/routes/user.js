import { Router } from "express";
import { User } from "../models/index.js";
import checkAuth from "../middlewares/check-auth.js";
import handleError from "../utils/handle-error.js";

const router = new Router();

router.get('', checkAuth, async (req, res) => {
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
        const users = await User.findAll({
            where: filters,
            ...othersParams
        });
        res.json(users);
    } catch (error) {
        handleError(res, error);
    }
});

router.post('', async (req, res) => {
    const { id, ...data } = req.body;
    try {
        const user = await User.create(data);
        res.status(201).json(user);
    } catch (error) {
        handleError(res, error);
    }
});

router.get('/:id', checkAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.sendStatus(422);
    const user = await User.findByPk(id);

    if (user) return res.json(user);
    res.sendStatus(404);
});

router.patch('/:id', checkAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.sendStatus(422);
    const { id: bodyId, ...data } = req.body;
    try {
        const user = await User.findByPk(id);
        if (!user) return res.sendStatus(404);
        await user.update(data);
        res.json(user);
    } catch (error) {
        handleError(res, error);
    }
});

router.delete('/:id', checkAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.sendStatus(422);
    const nbDeleted = await User.destroy({
        where: { id }
    });

    if (nbDeleted) return res.sendStatus(204);
    res.sendStatus(404);
});

export default router;
