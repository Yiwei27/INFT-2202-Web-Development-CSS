/*
 * RecipeList.jsx
 * This component fetches recipe data from a local JSON file and renders it as a grid of cards.
 */

import { useState, useEffect } from "react";
import recipesData from "../data/recipes.json";

function getInitialUrlState() {
  const params = new URLSearchParams(window.location.search);

  const search = params.get("search") ?? "";
  const sort = params.get("sort") ?? "title";

  const p = parseInt(params.get("page") ?? "1", 10);
  const page = Number.isFinite(p) && p > 0 ? p : 1;

  return { search, sort, page };
}

function RecipeList() {
  // Recipes are immediate
  const recipes = Array.isArray(recipesData) ? recipesData : [];

  // Read URL before first render
  const initial = getInitialUrlState();
  const [search, setSearch] = useState(initial.search);
  const [sort, setSort] = useState(initial.sort);
  const [page, setPage] = useState(initial.page);

  // Part 3 requirement
  const PER_PAGE = 4;

  // Part 4: Back/forward sync
  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);

      const urlSearch = params.get("search") ?? "";
      const urlSort = params.get("sort") ?? "title";

      const p = parseInt(params.get("page") ?? "1", 10);
      const urlPage = Number.isFinite(p) && p > 0 ? p : 1;

      setSearch(urlSearch);
      setSort(urlSort);
      setPage(urlPage);
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Filter + sort
  const q = search.trim().toLowerCase();
  const filtered = recipes.filter((r) => {
    const name = String(r?.name ?? r?.title ?? "").toLowerCase();
    const ingredients = Array.isArray(r?.ingredients)
        ? r.ingredients.join(" ").toLowerCase()
        : "";
    return q === "" || name.includes(q) || ingredients.includes(q);
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "title") {
      const aTitle = String(a?.name ?? a?.title ?? "");
      const bTitle = String(b?.name ?? b?.title ?? "");
      return aTitle.localeCompare(bTitle);
    }
    return 0;
  });

  // Part 3: Pagination with slice()
  const totalPages = Math.max(1, Math.ceil(sorted.length / PER_PAGE));

  // Keep page in range (important when searching)
  useEffect(() => {
    if (sorted.length === 0) return;
    if (page > totalPages) setPage(totalPages);
    if (page < 1) setPage(1);
  }, [page, totalPages, sorted.length]);

  const startIndex = (page - 1) * PER_PAGE;
  const pageRecipes = sorted.slice(startIndex, startIndex + PER_PAGE);

  // Part 4: pushState when state changes (no reload)
  useEffect(() => {
    const params = new URLSearchParams();
    if (search.trim() !== "") params.set("search", search.trim());
    if (sort) params.set("sort", sort);
    if (page !== 1) params.set("page", String(page));

    const desiredSearch = params.toString() ? `?${params.toString()}` : "";
    if (window.location.search !== desiredSearch) {
      window.history.pushState({}, "", `${window.location.pathname}${desiredSearch}`);
    }
  }, [search, sort, page]);

  return (
      <>
        <h1 style={{ padding: "20px 20px 0 20px" }}>Recipe Book</h1>

        {/* Search + Sort UI */}
        <div className="container my-3" style={{ maxWidth: "1000px" }}>
          <div className="row g-2">
            <div className="col-md-8">
              <input
                  className="form-control"
                  placeholder="Search recipes..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1); // user action only
                  }}
              />
            </div>

            <div className="col-md-4">
              <select
                  className="form-select"
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1); // user action only
                  }}
              >
                <option value="title">Title A–Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Cards */}
        <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "1rem",
            }}
        >
          {pageRecipes.map((recipe, idx) => (
              <div
                  key={recipe?.id ?? `${recipe?.name ?? recipe?.title ?? "r"}-${idx}`}
                  className="card"
                  style={{
                    width: "320px",
                    padding: "1rem",
                    background: "white",
                    borderRadius: "10px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                  }}
              >
                <h4>{recipe?.name ?? recipe?.title ?? "Untitled Recipe"}</h4>

                <strong>Ingredients:</strong>
                <ul>
                  {(Array.isArray(recipe?.ingredients) ? recipe.ingredients : []).map((item, i) => (
                      <li key={i}>{item}</li>
                  ))}
                </ul>

                <strong>Instructions:</strong>
                <p>{recipe?.instructions ?? ""}</p>
              </div>
          ))}
        </div>

        {/* Bootstrap Pagination UI */}
        <nav className="d-flex justify-content-center my-3" aria-label="pagination">
          <ul className="pagination">
            <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
              <button
                  className="page-link"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
              >
                Prev
              </button>
            </li>

            <li className="page-item disabled">
            <span className="page-link">
              Page {page} / {totalPages}
            </span>
            </li>

            <li className={`page-item ${page === totalPages ? "disabled" : ""}`}>
              <button
                  className="page-link"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
              >
                Next
              </button>
            </li>
          </ul>
        </nav>
      </>
  );
}

export default RecipeList;