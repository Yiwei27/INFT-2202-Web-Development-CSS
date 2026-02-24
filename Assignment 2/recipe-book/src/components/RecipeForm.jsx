// src/components/RecipeForm.jsx
// Demonstrates:
// - Controlled form inputs using useState
// - Real-time + onsubmit validation
// - Event handlers (onChange, onSubmit)
// - Async form submission (fetch + async/await)
// - loading, success, and error states
import BootstrapCard from "./RecipeCard.jsx";
import { useState } from "react";
import validator from "validator";
import {
  saveRecipeDraft,
  loadRecipeDraft,
  clearRecipeDraft,
} from "../utils/storage.js";

const emptyForm = {
  name: "",
  email: "",
  ingredients: "",
  instructions: "",
};

const RecipeForm = () => {
  
  const [formData, setFormData] = useState(() => {
    const draft = loadRecipeDraft();
    return Object.keys(draft || {}).length ? { ...emptyForm, ...draft } : emptyForm;
  });

  // Errors object: keys match field names
  const [errors, setErrors] = useState({});

  // Form submission states: 'idle', 'submitting', 'success', 'error'
  const [status, setStatus] = useState("idle");

  // User-facing message after submission
  const [submitMessage, setSubmitMessage] = useState("");

  // Save draft to localStorage whenever the user types
  useEffect(() => {
    saveRecipeDraft(formData);
  }, [formData]);


  // Validation function
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = "Recipe name is required";

    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!validator.isEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.ingredients.trim()) newErrors.ingredients = "Ingredients are required";
    if (!formData.instructions.trim()) newErrors.instructions = "Instructions are required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle changes in any input field
  const handleChange = (e) => {
    const { name, value } = e.target; //

    // Update state and save the same updated object to localStorage
    setFormData((prev) => {
      const updated = { ...prev, [name]: value }; 
      saveRecipeDraft(updated);
      return updated;
    });

    // Clear error as user fixes the field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" })); // 
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setStatus("submitting");
    setSubmitMessage("Submitting recipe...");

    try {
      const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Failed to submit recipe");

      const data = await response.json();
      console.log("Submitted recipe successfully:", data);

      setStatus("success");
      setSubmitMessage("Success! Your recipe was submitted.");

      // Clear draft on success
      clearRecipeDraft();

      // Reset form and handle errors
      setFormData(emptyForm);
      setErrors({});
    } catch (err) {
      setStatus("error");
      setSubmitMessage(`Error submitting recipe: ${err.message}`);
    }
  };

  return (
   <BootstrapCard title="Submit a New Recipe">
  <form onSubmit={handleSubmit}>
    
      <h2>Submit a New Recipe</h2>

      <div style={{ marginBottom: "1rem" }}>
        <label htmlFor="name">Recipe Name:</label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          style={{ marginTop: "0.25rem" }}
        />
        {errors.name && (
          <span style={{ color: "red", fontSize: "0.9rem" }}>{errors.name}</span>
        )}
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          style={{ marginTop: "0.25rem" }}
        />
        {errors.email && (
          <span style={{ color: "red", fontSize: "0.9rem" }}>{errors.email}</span>
        )}
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label htmlFor="ingredients">Ingredients:</label>
        <textarea
          id="ingredients"
          name="ingredients"
          value={formData.ingredients}
          onChange={handleChange}
          rows={4}
          style={{ marginTop: "0.25rem" }}
        />
        {errors.ingredients && (
          <span style={{ color: "red", fontSize: "0.9rem" }}>
            {errors.ingredients}
          </span>
        )}
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label htmlFor="instructions">Instructions:</label>
        <textarea
          id="instructions"
          name="instructions"
          value={formData.instructions}
          onChange={handleChange}
          rows={5}
          style={{ marginTop: "0.25rem" }}
        />
        {errors.instructions && (
          <span style={{ color: "red", fontSize: "0.9rem" }}>
            {errors.instructions}
          </span>
        )}
      </div>

      <button type="submit" disabled={status === "submitting"}>
        {status === "submitting" ? "Submitting..." : "Submit Recipe"}
      </button>

      {submitMessage && (
        <p
          aria-live="polite"
          style={{
            marginTop: "1rem",
            color:
              status === "success"
                ? "green"
                : status === "error"
                ? "red"
                : "#111",
            fontWeight: "bold",
          }}
        >
          {submitMessage}
        </p>
      )}
    </form>
    </BootstrapCard>
  );
};

export default RecipeForm;
