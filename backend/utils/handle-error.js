export default function handleError(res, error) {
    if (error.name === "SequelizeValidationError" || error.name === "SequelizeUniqueConstraintError") {
        const errors = {};
        for (const item of error.errors) {
            errors[item.path] = [...(errors[item.path] || []), item.message];
        }
        return res.status(422).json(errors);
    }
    console.error(error.message);
    res.sendStatus(500);
}
