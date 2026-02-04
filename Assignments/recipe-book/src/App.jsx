import RecipeList from "./components/RecipeList.jsx";
import RecipeForm from "./components/RecipeForm.jsx"; // if you have it

function App() {
  return (
    <div>
      <h1>Interactive Recipe Book Phase-1</h1>

      <RecipeList />

      
      { <RecipeForm /> }
    </div>
  );
}

export default App;
