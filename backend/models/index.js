import User from "./user.js";
import Recipe from "./recipe.js";
import Ingredient from "./ingredient.js";
import ShoppingList from "./shopping-list.js";
import RecipeIngredient from "./recipe-ingredient.js";
import ShoppingListIngredient from "./shopping-list-ingredient.js";

User.hasMany(Recipe, { foreignKey: { name: "userId", allowNull: false }, onDelete: "CASCADE" });
Recipe.belongsTo(User, { foreignKey: { name: "userId", allowNull: false } });

User.hasMany(ShoppingList, { foreignKey: { name: "userId", allowNull: false }, onDelete: "CASCADE" });
ShoppingList.belongsTo(User, { foreignKey: { name: "userId", allowNull: false } });

Recipe.belongsToMany(Ingredient, { through: RecipeIngredient, foreignKey: "recipeId", otherKey: "ingredientId" });
Ingredient.belongsToMany(Recipe, { through: RecipeIngredient, foreignKey: "ingredientId", otherKey: "recipeId" });

ShoppingList.belongsToMany(Ingredient, { through: ShoppingListIngredient, foreignKey: "shoppingListId", otherKey: "ingredientId" });
Ingredient.belongsToMany(ShoppingList, { through: ShoppingListIngredient, foreignKey: "ingredientId", otherKey: "shoppingListId" });

export { User, Recipe, Ingredient, ShoppingList, RecipeIngredient, ShoppingListIngredient };