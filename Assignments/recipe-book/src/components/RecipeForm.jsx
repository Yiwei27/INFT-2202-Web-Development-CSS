// This component will demonstrate
// - Controlled form inputs using useState
// - Real-time and onsubmit validation
// - Event handlers (onChange, onSubmit)
// - Async form submission (fetch + async/await)
// - loading, success, and error states

import { useEffect, useState } from "react";
import validator from "validator";

import {saveRecipeDraft,loadRecipeDraft,clearRecipeDraft} from "../utils/storage.js";

function RecipeForm() {
  // Single state object for all form fields
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    ingredients: "",
    instructions: ""
  });

  // Errors object: keys match field names
  const [errors, setErrors] = useState({});

  // Form submission states: 'idle', 'submitting', 'success', 'error'
  const [status, setStatus] = useState("idle");

  // User-facing message after submission
  const [submitMessage, setSubmitMessage] = useState("");

  // Load saved draft from localStorage
  useEffect(() => {
    const draft = loadRecipeDraft();
    if (Object.keys(draft).length > 0) {
      setFormData(draft);
    }
  }, []);

  // Save draft to localStorage whenever the user types
  useEffect(() => {
    saveRecipeDraft(formData);
  }, [formData]);


  // Validation function
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Recipe name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!validator.isEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.ingredients.trim()) {
      newErrors.ingredients = "Ingredients are required";
    }

    if (!formData.instructions.trim()) {
      newErrors.instructions = "Instructions are required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle changes in any input field
  const handleChange = (e) => {
    const { name, value } = e.target;

    // Update state 
   setFormData( prev => ({
           ...prev,
            [name]: value
        }));

    // Clear error as user fixes the field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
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
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error("Failed to submit recipe");
      }

      const data = await response.json();
      console.log("Submitted recipe successfully:", data);

      setStatus("success");
      setSubmitMessage("Success! Your recipe was submitted (fake API).");

      // Clear draft on success
      clearRecipeDraft();

      // Reset form + errors
      setFormData({name: "",email: "",ingredients: "",instructions: ""});
      setErrors({});
      
    } catch (err) {
      setStatus("error");
      setSubmitMessage(`Error submitting recipe: ${err.message}`);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="card"
      style={{
        maxWidth: "700px",
        margin: "2rem auto",
        padding: "1.5rem"
      }}
    >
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
          style={{
            marginTop: "1rem",
            color: status === "success" ? "green" : status === "error" ? "red" : "#111",
            fontWeight: "bold"
          }}
        >
          {submitMessage}
        </p>
      )}
    </form>
  );
}

export default RecipeForm;
