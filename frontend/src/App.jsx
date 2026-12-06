import { useEffect, useState } from 'react'
import './App.css'
import api from './api'
import MyButton from './components/button'
import Login from './views/login'
import Register from './views/register'
import RecipesView from './views/recipes'
import ShoppingListsView from './views/shopping-lists'
import IngredientsView from './views/ingredients'
import UsersView from './views/users'
import ItemIngredientsView from './views/item-ingredients'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [view, setView] = useState("recipes");
  const [opened, setOpened] = useState(null);

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      const { sub } = JSON.parse(atob(token.split('.')[1]));
      api('/users/' + sub)
        .then(data => setUser(data))
        .catch(() => setToken(null));
    } else {
      setUser(null);
      localStorage.removeItem('token');
    }
  }, [token]);

  function changeView(newView) {
    setOpened(null);
    setView(newView);
  }

  if (!user) {
    return <>
      <h1>Recettes &amp; courses</h1>
      <Login onLogin={setToken} />
      <Register />
    </>
  }

  return <>
    <header>
      <p>Connecté : {user.email} ({user.role})</p>
      <nav>
        <MyButton content="Recettes" handleClick={() => changeView("recipes")} />
        <MyButton content="Listes de courses" handleClick={() => changeView("shopping-lists")} />
        <MyButton content="Ingrédients" handleClick={() => changeView("ingredients")} />
        {user.role === "ADMIN" && <MyButton content="Utilisateurs" handleClick={() => changeView("users")} />}
        <MyButton content="Déconnexion" color="red" handleClick={() => setToken(null)} />
      </nav>
    </header>

    {opened && <ItemIngredientsView
      user={user}
      resource={opened.resource}
      item={opened.item}
      onBack={() => setOpened(null)}
    />}
    {!opened && view === "recipes" && <RecipesView user={user} onOpen={(item) => setOpened({ resource: "recipes", item })} />}
    {!opened && view === "shopping-lists" && <ShoppingListsView user={user} onOpen={(item) => setOpened({ resource: "shopping-lists", item })} />}
    {!opened && view === "ingredients" && <IngredientsView user={user} />}
    {!opened && view === "users" && user.role === "ADMIN" && <UsersView user={user} />}
  </>
}

export default App
