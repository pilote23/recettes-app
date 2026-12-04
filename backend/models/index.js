import User from "./user.js";
import Recipe from "./recipe.js";
import Ingredient from "./ingredient.js";
import RecipeIngredient from "./recipe-ingredient.js";

User.hasMany(Recipe, { foreignKey: { name: "userId", allowNull: false }, onDelete: "CASCADE" });
Recipe.belongsTo(User, { foreignKey: { name: "userId", allowNull: false } });

Recipe.belongsToMany(Ingredient, { through: RecipeIngredient, foreignKey: "recipeId", otherKey: "ingredientId" });
Ingredient.belongsToMany(Recipe, { through: RecipeIngredient, foreignKey: "ingredientId", otherKey: "recipeId" });

export { User, Recipe, Ingredient, RecipeIngredient };
