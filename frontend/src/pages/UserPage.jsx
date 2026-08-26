import { useEffect, useState } from "react";
import {
  Search,
  LogOut,
  MapPin,
  Mail,
  Star,
  Lock,
  X,
} from "lucide-react";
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

  // ===============================
  // PASSWORD UPDATE STATE
  // ===============================

  const [showPasswordForm, setShowPasswordForm] =
    useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordLoading, setPasswordLoading] =
    useState(false);

  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] =
    useState("");

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  // ===============================
  // FETCH STORES
  // ===============================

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

  // ===============================
  // RATING
  // ===============================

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

  // ===============================
  // PASSWORD FORM
  // ===============================

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswordData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setPasswordError("");
    setPasswordSuccess("");
  };

  const updatePassword = async (event) => {
    event.preventDefault();

    setPasswordError("");
    setPasswordSuccess("");

    const {
      currentPassword,
      newPassword,
      confirmPassword,
    } = passwordData;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError(
        "Please fill in all password fields."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError(
        "New password and confirm password do not match."
      );
      return;
    }

    const passwordRegex =
      /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

    if (!passwordRegex.test(newPassword)) {
      setPasswordError(
        "Password must be 8-16 characters and include at least one uppercase letter and one special character."
      );
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        "New password must be different from your current password."
      );
      return;
    }

    try {
      setPasswordLoading(true);

      /*
       * This uses the existing backend password-update
       * endpoint.
       */
      await api.put("/auth/password", {
        currentPassword,
        newPassword,
      });

      setPasswordSuccess(
        "Password updated successfully."
      );

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      setPasswordError(
        error.response?.data?.message ||
          "Unable to update password."
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  // ===============================
  // LOGOUT
  // ===============================

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  // ===============================
  // RETURN
  // ===============================

  return (
    <div className="user-dashboard">

      {/* ===============================
          TOP NAVBAR
      =============================== */}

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

      {/* ===============================
          MAIN CONTENT
      =============================== */}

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

        {/* ===============================
            PASSWORD SECTION
        =============================== */}

        <section
          style={{
            marginBottom: "24px",
            background: "#ffffff",
            border: "1px solid #e7e3db",
            borderRadius: "14px",
            padding: "18px 22px",
            boxShadow:
              "0 4px 18px rgba(0, 0, 0, 0.035)",
          }}
        >

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "15px",
              flexWrap: "wrap",
            }}
          >

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
              }}
            >

              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "10px",
                  background: "#fff5d8",
                  color: "#a5791b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Lock size={19} />
              </div>

              <div>

                <strong
                  style={{
                    display: "block",
                    fontSize: "15px",
                    color: "#292929",
                  }}
                >
                  Account Security
                </strong>

                <span
                  style={{
                    display: "block",
                    marginTop: "3px",
                    color: "#99958d",
                    fontSize: "12px",
                  }}
                >
                  Keep your StoreRate account secure.
                </span>

              </div>

            </div>

            <button
              type="button"
              onClick={() => {
                setShowPasswordForm(
                  (previous) => !previous
                );

                setPasswordError("");
                setPasswordSuccess("");
              }}
              style={{
                border: "1px solid #d1a12e",
                background: "#f3c34d",
                color: "#29261f",
                borderRadius: "9px",
                padding: "10px 16px",
                cursor: "pointer",
                fontWeight: 650,
                fontSize: "13px",
              }}
            >
              {showPasswordForm
                ? "Close"
                : "Change Password"}
            </button>

          </div>

          {showPasswordForm && (

            <form
              onSubmit={updatePassword}
              style={{
                marginTop: "20px",
                paddingTop: "20px",
                borderTop:
                  "1px solid #eeeae3",
                maxWidth: "600px",
              }}
            >

              {passwordError && (
                <div
                  style={{
                    marginBottom: "12px",
                    padding: "10px 12px",
                    border:
                      "1px solid #ecd0ca",
                    borderRadius: "8px",
                    background: "#fff7f5",
                    color: "#a74438",
                    fontSize: "12px",
                  }}
                >
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div
                  style={{
                    marginBottom: "12px",
                    padding: "10px 12px",
                    border:
                      "1px solid #cfe2d2",
                    borderRadius: "8px",
                    background: "#f5fbf5",
                    color: "#4c7953",
                    fontSize: "12px",
                  }}
                >
                  {passwordSuccess}
                </div>
              )}

              <label
                style={{
                  display: "block",
                  marginBottom: "7px",
                  fontSize: "13px",
                  fontWeight: 650,
                  color: "#292929",
                }}
              >
                Current Password
              </label>

              <input
                type="password"
                name="currentPassword"
                value={
                  passwordData.currentPassword
                }
                onChange={handlePasswordChange}
                placeholder="Enter current password"
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "12px 14px",
                  marginBottom: "15px",
                  border:
                    "1px solid #ddd7cb",
                  borderRadius: "9px",
                  fontSize: "13px",
                  outline: "none",
                }}
              />

              <label
                style={{
                  display: "block",
                  marginBottom: "7px",
                  fontSize: "13px",
                  fontWeight: 650,
                  color: "#292929",
                }}
              >
                New Password
              </label>

              <input
                type="password"
                name="newPassword"
                value={
                  passwordData.newPassword
                }
                onChange={handlePasswordChange}
                placeholder="Enter new password"
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "12px 14px",
                  marginBottom: "6px",
                  border:
                    "1px solid #ddd7cb",
                  borderRadius: "9px",
                  fontSize: "13px",
                  outline: "none",
                }}
              />

              <small
                style={{
                  display: "block",
                  marginBottom: "15px",
                  color: "#99958d",
                  fontSize: "11px",
                }}
              >
                8-16 characters • uppercase • special
                character
              </small>

              <label
                style={{
                  display: "block",
                  marginBottom: "7px",
                  fontSize: "13px",
                  fontWeight: 650,
                  color: "#292929",
                }}
              >
                Confirm New Password
              </label>

              <input
                type="password"
                name="confirmPassword"
                value={
                  passwordData.confirmPassword
                }
                onChange={handlePasswordChange}
                placeholder="Confirm new password"
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "12px 14px",
                  marginBottom: "17px",
                  border:
                    "1px solid #ddd7cb",
                  borderRadius: "9px",
                  fontSize: "13px",
                  outline: "none",
                }}
              />

              <button
                type="submit"
                disabled={passwordLoading}
                style={{
                  border: "1px solid #d1a12e",
                  background: "#f3c34d",
                  color: "#29261f",
                  borderRadius: "9px",
                  padding: "11px 18px",
                  cursor: passwordLoading
                    ? "not-allowed"
                    : "pointer",
                  fontWeight: 650,
                  fontSize: "13px",
                  opacity: passwordLoading
                    ? 0.6
                    : 1,
                }}
              >
                {passwordLoading
                  ? "Updating..."
                  : "Update Password"}
              </button>

            </form>

          )}

        </section>

        {/* ===============================
            SEARCH
        =============================== */}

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

        {/* ===============================
            ERROR
        =============================== */}

        {error && (
          <div className="dashboard-error">

            {error}

            <button
              onClick={() =>
                fetchStores(search)
              }
            >
              Retry
            </button>

          </div>
        )}

        {/* ===============================
            LOADING / EMPTY / STORES
        =============================== */}

        {loading ? (

          <div className="loading-state">

            <div className="spinner"></div>

            <p>
              Loading stores...
            </p>

          </div>

        ) : stores.length === 0 ? (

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
                                  store.overallRating ||
                                    0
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