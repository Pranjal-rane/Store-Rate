import { useEffect, useState } from "react";
import { Search, LogOut, MapPin, Mail, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const UserPage = () => {
  const navigate = useNavigate();

  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedRating, setSelectedRating] = useState({});
  const [submitting, setSubmitting] = useState({});

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const fetchStores = async (searchValue = "") => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/stores", {
        params: {
          search: searchValue,
        },
      });

      setStores(response.data.stores);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to load stores."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStores(search);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const handleRatingSelect = (storeId, rating) => {
    setSelectedRating((previous) => ({
      ...previous,
      [storeId]: rating,
    }));
  };

  const submitRating = async (store) => {
    const rating = selectedRating[store.id];

    if (!rating) {
      return;
    }

    try {
      setSubmitting((previous) => ({
        ...previous,
        [store.id]: true,
      }));

      if (store.userRatingId) {
        await api.put(
          `/ratings/${store.userRatingId}`,
          {
            rating,
          }
        );
      } else {
        await api.post("/ratings", {
          storeId: store.id,
          rating,
        });
      }

      await fetchStores(search);

      setSelectedRating((previous) => ({
        ...previous,
        [store.id]: undefined,
      }));
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to submit rating."
      );
    } finally {
      setSubmitting((previous) => ({
        ...previous,
        [store.id]: false,
      }));
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  return (
    <div className="user-dashboard">

      {/* TOP NAVBAR */}
      <header className="topbar">

        <div className="topbar-brand">
          <div className="topbar-logo">
            ★
          </div>

          <div>
            <h2>StoreRate</h2>
            <span>Store Discovery</span>
          </div>
        </div>

        <div className="topbar-user">

          <div className="user-info">
            <strong>
              {user.name || "User"}
            </strong>

            <span>
              {user.email || ""}
            </span>
          </div>

          <button
            className="logout-button"
            onClick={logout}
          >
            <LogOut size={18} />
            Logout
          </button>

        </div>

      </header>

      {/* MAIN CONTENT */}
      <main className="user-main">

        <section className="page-heading">

          <div>
            <p className="eyebrow">
              STORE DIRECTORY
            </p>

            <h1>
              Find a store you can trust.
            </h1>

            <p>
              Discover stores and share your
              experience with the community.
            </p>
          </div>

          <div className="store-count">
            <strong>{stores.length}</strong>
            <span>Stores</span>
          </div>

        </section>

        {/* SEARCH */}
        <section className="search-section">

          <div className="search-box">

            <Search size={20} />

            <input
              type="text"
              placeholder="Search by store name or address..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            {search && (
              <button
                className="clear-search"
                onClick={() => setSearch("")}
              >
                Clear
              </button>
            )}

          </div>

        </section>

        {/* ERROR */}
        {error && (
          <div className="dashboard-error">
            {error}

            <button
              onClick={() => fetchStores(search)}
            >
              Retry
            </button>
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>

            <p>
              Loading stores...
            </p>
          </div>
        ) : stores.length === 0 ? (

          /* EMPTY */
          <div className="empty-state">

            <div className="empty-icon">
              <Search size={28} />
            </div>

            <h2>
              No stores found
            </h2>

            <p>
              Try searching with a different
              store name or address.
            </p>

          </div>

        ) : (

          /* STORE GRID */
          <section className="store-grid">

            {stores.map((store) => {

              const currentRating =
                selectedRating[store.id] ||
                store.userRating ||
                0;

              const hasRating =
                Boolean(store.userRatingId);

              return (
                <article
                  className="store-card"
                  key={store.id}
                >

                  <div className="store-card-top">

                    <div className="store-avatar">
                      {store.name
                        ?.charAt(0)
                        ?.toUpperCase()}
                    </div>

                    <div className="store-title">

                      <h2>
                        {store.name}
                      </h2>

                      <div className="store-meta">

                        <span>
                          <MapPin size={15} />
                          {store.address}
                        </span>

                        {store.email && (
                          <span>
                            <Mail size={15} />
                            {store.email}
                          </span>
                        )}

                      </div>

                    </div>

                  </div>

                  <div className="rating-summary">

                    <div className="overall-rating">

                      <div className="rating-number">
                        {Number(
                          store.overallRating || 0
                        ).toFixed(1)}
                      </div>

                      <div>
                        <div className="stars-display">
                          {[
                            1,
                            2,
                            3,
                            4,
                            5,
                          ].map((star) => (
                            <Star
                              key={star}
                              size={17}
                              fill={
                                star <=
                                Math.round(
                                  store.overallRating || 0
                                )
                                  ? "currentColor"
                                  : "none"
                              }
                            />
                          ))}
                        </div>

                        <span>
                          {store.totalRatings}{" "}
                          {store.totalRatings === 1
                            ? "rating"
                            : "ratings"}
                        </span>
                      </div>

                    </div>

                  </div>

                  <div className="your-rating">

                    <div className="rating-label">
                      <span>
                        Your rating
                      </span>

                      {hasRating && (
                        <span className="rated-badge">
                          Rated
                        </span>
                      )}
                    </div>

                    <div className="interactive-stars">

                      {[1, 2, 3, 4, 5].map(
                        (star) => (
                          <button
                            key={star}
                            type="button"
                            className={
                              star <=
                              currentRating
                                ? "star active"
                                : "star"
                            }
                            onClick={() =>
                              handleRatingSelect(
                                store.id,
                                star
                              )
                            }
                            aria-label={`Rate ${star} stars`}
                          >
                            <Star
                              size={25}
                              fill={
                                star <=
                                currentRating
                                  ? "currentColor"
                                  : "none"
                              }
                            />
                          </button>
                        )
                      )}

                    </div>

                    {currentRating > 0 && (
                      <div className="rating-action">

                        <span>
                          {currentRating}/5
                        </span>

                        <button
                          className="rate-button"
                          disabled={
                            submitting[store.id]
                          }
                          onClick={() =>
                            submitRating(store)
                          }
                        >
                          {submitting[store.id]
                            ? "Saving..."
                            : hasRating
                            ? "Update Rating"
                            : "Submit Rating"}
                        </button>

                      </div>
                    )}

                  </div>

                </article>
              );
            })}

          </section>
        )}

      </main>

    </div>
  );
};

export default UserPage;