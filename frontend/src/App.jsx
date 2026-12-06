import { useEffect, useState } from 'react'
import './App.css'
import api from './api'
import MyButton from './components/button'
import Login from './views/login'
import Register from './views/register'
import RecipesView from './views/recipes'
import ShoppingListsView from './views/shopping-lists'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [view, setView] = useState("recipes");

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
        <MyButton content="Recettes" handleClick={() => setView("recipes")} />
        <MyButton content="Listes de courses" handleClick={() => setView("shopping-lists")} />
        <MyButton content="Déconnexion" color="red" handleClick={() => setToken(null)} />
      </nav>
    </header>

    {view === "recipes" && <RecipesView user={user} />}
    {view === "shopping-lists" && <ShoppingListsView user={user} />}
  </>
}

export default App
