import { useEffect, useState } from "react";
import {
  Store,
  Star,
  Users,
  Mail,
  MapPin,
  LogOut,
  TrendingUp,
  Lock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const OwnerPage = () => {
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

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

  const [passwordError, setPasswordError] =
    useState("");

  const [passwordSuccess, setPasswordSuccess] =
    useState("");

  // ===============================
  // FETCH DASHBOARD
  // ===============================

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/owner/dashboard"
      );

      setDashboard(response.data);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to load owner dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  // ===============================
  // LOGOUT
  // ===============================

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  // ===============================
  // RATING HELPERS
  // ===============================

  const getRatingCount = (rating) => {
    if (!dashboard?.users) return 0;

    return dashboard.users.filter(
      (item) => item.rating === rating
    ).length;
  };

  const getPercentage = (rating) => {
    if (!dashboard?.totalRatings) return 0;

    return Math.round(
      (getRatingCount(rating) /
        dashboard.totalRatings) *
        100
    );
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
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

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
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
  // LOADING
  // ===============================

  if (loading) {
    return (
      <div className="owner-loading">
        <div className="spinner"></div>
        <p>Loading store dashboard...</p>
      </div>
    );
  }

  // ===============================
  // ERROR
  // ===============================

  if (error) {
    return (
      <div className="owner-error-page">
        <div>
          <h2>Unable to load dashboard</h2>
          <p>{error}</p>

          <button onClick={fetchDashboard}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // ===============================
  // MAIN
  // ===============================

  return (
    <div className="owner-dashboard">

      {/* =====================================
          NAVBAR
      ===================================== */}

      <header className="owner-navbar">

        <div className="owner-brand">

          <div className="owner-logo">
            ★
          </div>

          <div>
            <h2>StoreRate</h2>
            <span>Store Owner Portal</span>
          </div>

        </div>

        <div className="owner-user">

          <div className="owner-user-info">

            <strong>
              {user.name || "Store Owner"}
            </strong>

            <span>
              Store Owner
            </span>

          </div>

          <button
            className="owner-logout"
            onClick={logout}
          >
            <LogOut size={16} />
            Logout
          </button>

        </div>

      </header>

      {/* =====================================
          MAIN
      ===================================== */}

      <main className="owner-main">

        {/* =====================================
            HEADING
        ===================================== */}

        <div className="owner-heading">

          <div>

            <p className="owner-eyebrow">
              STORE MANAGEMENT
            </p>

            <h1>
              Store Owner Dashboard
            </h1>

            <p>
              Monitor your store performance
              and customer ratings.
            </p>

          </div>

        </div>

        {/* =====================================
            PASSWORD / ACCOUNT SECURITY
        ===================================== */}

        <section
          style={{
            marginBottom: "24px",
            background: "#ffffff",
            border: "1px solid #e5e0d7",
            borderRadius: "14px",
            padding: "20px 24px",
            boxShadow:
              "0 4px 18px rgba(0, 0, 0, 0.035)",
          }}
        >

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "16px",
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
                  width: "42px",
                  height: "42px",
                  borderRadius: "10px",
                  background: "#fff4d2",
                  color: "#b17c08",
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
                    color: "#202020",
                  }}
                >
                  Account Security
                </strong>

                <span
                  style={{
                    display: "block",
                    marginTop: "3px",
                    fontSize: "12px",
                    color: "#8d8982",
                  }}
                >
                  Keep your StoreRate owner account secure.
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
                border: "1px solid #d49b19",
                background: "#f6c54e",
                color: "#211f1a",
                borderRadius: "9px",
                padding: "10px 17px",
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
                maxWidth: "620px",
              }}
            >

              {/* ERROR */}

              {passwordError && (
                <div
                  style={{
                    marginBottom: "14px",
                    padding: "11px 13px",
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

              {/* SUCCESS */}

              {passwordSuccess && (
                <div
                  style={{
                    marginBottom: "14px",
                    padding: "11px 13px",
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

              {/* CURRENT PASSWORD */}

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
                  marginBottom: "16px",
                  border:
                    "1px solid #ddd7cb",
                  borderRadius: "9px",
                  fontSize: "13px",
                  outline: "none",
                }}
              />

              {/* NEW PASSWORD */}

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
                  marginBottom: "16px",
                  color: "#99958d",
                  fontSize: "11px",
                }}
              >
                8-16 characters • uppercase • special
                character
              </small>

              {/* CONFIRM PASSWORD */}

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
                  marginBottom: "18px",
                  border:
                    "1px solid #ddd7cb",
                  borderRadius: "9px",
                  fontSize: "13px",
                  outline: "none",
                }}
              />

              {/* UPDATE BUTTON */}

              <button
                type="submit"
                disabled={passwordLoading}
                style={{
                  border: "1px solid #d49b19",
                  background: "#f6c54e",
                  color: "#211f1a",
                  borderRadius: "9px",
                  padding: "11px 20px",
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

        {/* =====================================
            STAT CARDS
        ===================================== */}

        <section className="owner-stat-grid">

          <div className="owner-stat-card">

            <div className="owner-stat-icon rating">
              <Star
                size={22}
                fill="currentColor"
              />
            </div>

            <div>

              <span>
                Average Rating
              </span>

              <strong>
                {dashboard.averageRating.toFixed(1)}
              </strong>

              <div className="owner-small-stars">

                {Array.from(
                  { length: 5 },
                  (_, index) => (

                    <Star
                      key={index}
                      size={12}
                      fill={
                        index <
                        Math.round(
                          dashboard.averageRating
                        )
                          ? "currentColor"
                          : "none"
                      }
                    />

                  )
                )}

              </div>

            </div>

          </div>

          <div className="owner-stat-card">

            <div className="owner-stat-icon users">
              <Users size={22} />
            </div>

            <div>

              <span>
                Total Ratings
              </span>

              <strong>
                {dashboard.totalRatings}
              </strong>

              <small>
                Customer responses
              </small>

            </div>

          </div>

          <div className="owner-stat-card">

            <div className="owner-stat-icon store">
              <Store size={22} />
            </div>

            <div>

              <span>
                My Store
              </span>

              <strong className="store-stat-name">
                {dashboard.store.name}
              </strong>

              <small>
                Active store
              </small>

            </div>

          </div>

        </section>

        {/* =====================================
            STORE + DISTRIBUTION
        ===================================== */}

        <section className="owner-content-grid">

          {/* STORE CARD */}

          <div className="owner-panel">

            <div className="owner-panel-heading">

              <div>

                <h2>
                  Store Information
                </h2>

                <p>
                  Your registered store details
                </p>

              </div>

              <Store size={20} />

            </div>

            <div className="owner-store-card">

              <div className="owner-store-avatar">
                {dashboard.store.name
                  ?.charAt(0)
                  ?.toUpperCase()}
              </div>

              <div className="owner-store-details">

                <h3>
                  {dashboard.store.name}
                </h3>

                <div>
                  <Mail size={14} />
                  {dashboard.store.email}
                </div>

                <div>
                  <MapPin size={14} />
                  {dashboard.store.address}
                </div>

              </div>

            </div>

            <div className="owner-store-rating">

              <div>

                <span>
                  Overall Rating
                </span>

                <strong>
                  {dashboard.averageRating.toFixed(
                    1
                  )}
                </strong>

              </div>

              <div className="owner-big-stars">

                {Array.from(
                  { length: 5 },
                  (_, index) => (

                    <Star
                      key={index}
                      size={20}
                      fill={
                        index <
                        Math.round(
                          dashboard.averageRating
                        )
                          ? "currentColor"
                          : "none"
                      }
                    />

                  )
                )}

              </div>

            </div>

          </div>

          {/* RATING DISTRIBUTION */}

          <div className="owner-panel">

            <div className="owner-panel-heading">

              <div>

                <h2>
                  Rating Distribution
                </h2>

                <p>
                  Customer rating breakdown
                </p>

              </div>

              <TrendingUp size={20} />

            </div>

            <div className="rating-distribution">

              {[5, 4, 3, 2, 1].map(
                (rating) => {

                  const count =
                    getRatingCount(rating);

                  const percentage =
                    getPercentage(rating);

                  return (
                    <div
                      className="rating-row"
                      key={rating}
                    >

                      <div className="rating-label-owner">

                        <span>
                          {rating}
                        </span>

                        <Star
                          size={14}
                          fill="currentColor"
                        />

                      </div>

                      <div className="rating-bar">

                        <div
                          style={{
                            width: `${percentage}%`,
                          }}
                        ></div>

                      </div>

                      <span className="rating-count">
                        {count}
                      </span>

                    </div>
                  );
                }
              )}

            </div>

          </div>

        </section>

        {/* =====================================
            RECENT RATINGS
        ===================================== */}

        <section className="owner-panel ratings-panel">

          <div className="owner-panel-heading">

            <div>

              <h2>
                Customer Ratings
              </h2>

              <p>
                Recent ratings submitted
                for your store
              </p>

            </div>

            <div className="rating-total-badge">
              {dashboard.totalRatings} Ratings
            </div>

          </div>

          {dashboard.users.length === 0 ? (

            <div className="owner-empty">

              <div>
                <Star size={25} />
              </div>

              <h3>
                No ratings yet
              </h3>

              <p>
                Customer ratings will appear
                here when users rate your store.
              </p>

            </div>

          ) : (

            <div className="ratings-table-wrapper">

              <table className="owner-ratings-table">

                <thead>

                  <tr>

                    <th>
                      Customer
                    </th>

                    <th>
                      Email
                    </th>

                    <th>
                      Rating
                    </th>

                    <th>
                      Submitted
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {dashboard.users.map(
                    (item, index) => (

                      <tr
                        key={`${item.userId}-${index}`}
                      >

                        <td>

                          <div className="owner-customer">

                            <div className="customer-avatar">

                              {item.name
                                ?.charAt(0)
                                ?.toUpperCase()}

                            </div>

                            <div>

                              <strong>
                                {item.name}
                              </strong>

                              <span>
                                {item.address ||
                                  "Address not provided"}
                              </span>

                            </div>

                          </div>

                        </td>

                        <td>
                          {item.email}
                        </td>

                        <td>

                          <div className="customer-rating">

                            <span>
                              {item.rating}.0
                            </span>

                            <div>

                              {Array.from(
                                { length: 5 },
                                (_, starIndex) => (

                                  <Star
                                    key={starIndex}
                                    size={13}
                                    fill={
                                      starIndex <
                                      item.rating
                                        ? "currentColor"
                                        : "none"
                                    }
                                  />

                                )
                              )}

                            </div>

                          </div>

                        </td>

                        <td>
                          {formatDate(
                            item.submittedAt
                          )}
                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </section>

      </main>

    </div>
  );
};

export default OwnerPage;