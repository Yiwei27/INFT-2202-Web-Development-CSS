/*
 * RecipeList.jsx
 * This component fetches recipe data from a local JSON file and renders it as a grid of cards.
 */


import { useState, useEffect } from 'react';
import { loadFavorites, saveFavorites } from "../utils/storage.js";


function RecipeList() {
  // state to store recipes
  const [recipes, setRecipes] = useState([]);

  // add favorites state
  const [favoriteIds, setFavoriteIds] = useState(() => loadFavorites());

  // loading state: show message while fetching
  const [loading, setLoading] = useState(true);

  // error state: stores fetch errors for display
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRecipes = async () => {
      try {

        // vite-safe local JSON fetch
        const url = new URL("../data/recipes.json", import.meta.url);
        const response = await fetch(url);


        // check response status
        if (!response.ok) {
          throw new Error('Failed to fetch recipe data');
        }

        const data = await response.json();
        setRecipes(data);      // update state with recipes
        setLoading(false);     // done loading
      } catch (err) {
        setError(err);
        setLoading(false);
      }
    };

    fetchRecipes();
  }, []);

  // save favorites whenever they change
  useEffect(() => {
    saveFavorites(favoriteIds);
  }, [favoriteIds]);

  const toggleFavorite = (id) => {
    setFavoriteIds((prev) =>
        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // conditional rendering
  if (loading) {
    return <p style={{ textAlign: 'center' }}>Loading recipes, please wait...</p>;
  }

  if (error) {
    return (
      <p style={{ color: 'red', textAlign: 'center' }}>
        Error: {error.message}
      </p>
    );
  }

  // render recipe cards
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: '1rem'
      }}
    >
      {recipes.map((recipe) => {
        const isFav = favoriteIds.includes(recipe.id);

        return (
            <div
                key={recipe.id}
                className="card"
                style={{
                  width: "320px",
                  margin: "0.5rem",
                  padding: "1.25rem",
                  background: "white",
                  borderRadius: "10px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: "0.5rem" }}>
                <h3 style={{ marginTop: 0 }}>{recipe.name}</h3>

                <button type="button" onClick={() => toggleFavorite(recipe.id)}>
                  {isFav ? "★ Favorited" : "☆ Favorite"}
                </button>
              </div>

              <p style={{ marginBottom: "0.5rem" }}>
                <strong>Ingredients:</strong>
              </p>

              <ul style={{ marginTop: 0 }}>
                {recipe.ingredients.map((item, index) => (
                    <li key={index}>{item}</li>
                ))}
              </ul>

              <p style={{ marginBottom: 0 }}>
                <strong>Instructions:</strong> {recipe.instructions}
              </p>
            </div>
        );
      })}
    </div>
  );
}


export default RecipeList;
