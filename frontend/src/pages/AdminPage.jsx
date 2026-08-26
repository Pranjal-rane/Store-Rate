import { useEffect, useState } from "react";
import {
  Users,
  Store,
  Star,
  LogOut,
  Search,
  Plus,
  ArrowUpDown,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const AdminPage = () => {
  const navigate = useNavigate();

  const user = JSON.parse(
    localStorage.getItem("user") || "{}"
  );

  const [dashboard, setDashboard] = useState({
    totalUsers: 0,
    totalStores: 0,
    totalRatings: 0,
  });

  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [ratings, setRatings] = useState([]);

  const [activeTab, setActiveTab] = useState("overview");

  const [userSearch, setUserSearch] = useState("");
  const [storeSearch, setStoreSearch] = useState("");

  const [userRole, setUserRole] = useState("");

  const [userSort, setUserSort] = useState("name");
  const [userOrder, setUserOrder] = useState("asc");

  const [storeSort, setStoreSort] = useState("name");
  const [storeOrder, setStoreOrder] = useState("asc");

  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(false);
  const [storesLoading, setStoresLoading] = useState(false);
  const [ratingsLoading, setRatingsLoading] = useState(false);

  const [error, setError] = useState("");

  const [showUserModal, setShowUserModal] =
    useState(false);

  const [showStoreModal, setShowStoreModal] =
    useState(false);

  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    password: "",
    address: "",
    role: "USER",
  });

  const [storeForm, setStoreForm] = useState({
    name: "",
    email: "",
    address: "",
    ownerId: "",
  });

  const [savingUser, setSavingUser] =
    useState(false);

  const [savingStore, setSavingStore] =
    useState(false);

  /* ========================================
     DASHBOARD
  ======================================== */

  const fetchDashboard = async () => {
    try {
      const response = await api.get(
        "/admin/dashboard"
      );

      setDashboard(response.data);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to load dashboard."
      );
    }
  };

  /* ========================================
     USERS
  ======================================== */

  const fetchUsers = async () => {
    try {
      setUsersLoading(true);

      const response = await api.get(
        "/admin/users",
        {
          params: {
            search: userSearch,
            role: userRole || undefined,
            sortBy: userSort,
            sortOrder: userOrder,
          },
        }
      );

      setUsers(response.data.users);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to load users."
      );
    } finally {
      setUsersLoading(false);
    }
  };

  /* ========================================
     STORES
  ======================================== */

  const fetchStores = async () => {
    try {
      setStoresLoading(true);

      const response = await api.get(
        "/admin/stores",
        {
          params: {
            search: storeSearch,
            sortBy: storeSort,
            sortOrder: storeOrder,
          },
        }
      );

      setStores(response.data.stores);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to load stores."
      );
    } finally {
      setStoresLoading(false);
    }
  };

  /* ========================================
     RATINGS
  ======================================== */

  const fetchRatings = async () => {
    try {
      setRatingsLoading(true);

      const response = await api.get("/admin/ratings");

      setRatings(response.data.ratings || []);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to load ratings."
      );
    } finally {
      setRatingsLoading(false);
    }
  };

  const deleteRating = async (ratingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this customer rating? This action cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await api.delete(`/admin/ratings/${ratingId}`);

      await Promise.all([
        fetchRatings(),
        fetchDashboard(),
        fetchStores(),
      ]);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to delete rating."
      );
    }
  };

  /* ========================================
     INITIAL LOAD
  ======================================== */

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      await Promise.all([
        fetchDashboard(),
        fetchUsers(),
        fetchStores(),
        fetchRatings(),
      ]);

      setLoading(false);
    };

    load();
  }, []);

  /* ========================================
     SEARCH USERS
  ======================================== */

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 400);

    return () => clearTimeout(timer);
  }, [
    userSearch,
    userRole,
    userSort,
    userOrder,
  ]);

  /* ========================================
     SEARCH STORES
  ======================================== */

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStores();
    }, 400);

    return () => clearTimeout(timer);
  }, [
    storeSearch,
    storeSort,
    storeOrder,
  ]);

  /* ========================================
     USER FORM
  ======================================== */

  const handleUserChange = (event) => {
    setUserForm({
      ...userForm,
      [event.target.name]: event.target.value,
    });
  };

  const createUser = async (event) => {
    event.preventDefault();

    try {
      setSavingUser(true);
      setError("");

      await api.post(
        "/admin/users",
        userForm
      );

      setShowUserModal(false);

      setUserForm({
        name: "",
        email: "",
        password: "",
        address: "",
        role: "USER",
      });

      await Promise.all([
        fetchUsers(),
        fetchDashboard(),
      ]);

    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to create user."
      );
    } finally {
      setSavingUser(false);
    }
  };

  /* ========================================
     DELETE USER
  ======================================== */

  const deleteUser = async (userId, userRole, userName) => {
    if (userRole !== "USER") {
      setError(
        "Only customer users can be deleted from this screen."
      );
      return;
    }

    const confirmed = window.confirm(
      `Delete ${userName || "this user"}? Their submitted ratings will also be removed. This action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await api.delete(`/admin/users/${userId}`);

      await Promise.all([
        fetchUsers(),
        fetchDashboard(),
        fetchRatings(),
        fetchStores(),
      ]);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to delete user."
      );
    }
  };

  /* ========================================
     STORE FORM
  ======================================== */

  const handleStoreChange = (event) => {
    setStoreForm({
      ...storeForm,
      [event.target.name]: event.target.value,
    });
  };

  const createStore = async (event) => {
    event.preventDefault();

    try {
      setSavingStore(true);
      setError("");

      await api.post(
        "/admin/stores",
        {
          ...storeForm,
          ownerId: Number(
            storeForm.ownerId
          ),
        }
      );

      setShowStoreModal(false);

      setStoreForm({
        name: "",
        email: "",
        address: "",
        ownerId: "",
      });

      await Promise.all([
        fetchStores(),
        fetchDashboard(),
      ]);

    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to create store."
      );
    } finally {
      setSavingStore(false);
    }
  };

  /* ========================================
     LOGOUT
  ======================================== */

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  /* ========================================
     SORT
  ======================================== */

  const toggleUserSort = (field) => {
    if (userSort === field) {
      setUserOrder(
        userOrder === "asc"
          ? "desc"
          : "asc"
      );
    } else {
      setUserSort(field);
      setUserOrder("asc");
    }
  };

  const toggleStoreSort = (field) => {
    if (storeSort === field) {
      setStoreOrder(
        storeOrder === "asc"
          ? "desc"
          : "asc"
      );
    } else {
      setStoreSort(field);
      setStoreOrder("asc");
    }
  };

  /* ========================================
     LOADING
  ======================================== */

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="spinner"></div>
        <p>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">

      {/* =====================================
          SIDEBAR
      ===================================== */}

      <aside className="admin-sidebar">

        <div className="admin-brand">

          <div className="admin-logo">
            ★
          </div>

          <div>
            <h2>StoreRate</h2>
            <span>Administration</span>
          </div>

        </div>

        <nav className="admin-nav">

          <button
            className={
              activeTab === "overview"
                ? "admin-nav-item active"
                : "admin-nav-item"
            }
            onClick={() =>
              setActiveTab("overview")
            }
          >
            <Star size={18} />
            Overview
          </button>

          <button
            className={
              activeTab === "users"
                ? "admin-nav-item active"
                : "admin-nav-item"
            }
            onClick={() =>
              setActiveTab("users")
            }
          >
            <Users size={18} />
            Users
          </button>

          <button
            className={
              activeTab === "stores"
                ? "admin-nav-item active"
                : "admin-nav-item"
            }
            onClick={() =>
              setActiveTab("stores")
            }
          >
            <Store size={18} />
            Stores
          </button>

          <button
            className={
              activeTab === "ratings"
                ? "admin-nav-item active"
                : "admin-nav-item"
            }
            onClick={() =>
              setActiveTab("ratings")
            }
          >
            <Star size={18} />
            Ratings
          </button>

        </nav>

        <div className="admin-sidebar-bottom">

          <div className="admin-profile">

            <div className="admin-avatar">
              {user.name
                ?.charAt(0)
                ?.toUpperCase() || "A"}
            </div>

            <div>
              <strong>
                {user.name || "Administrator"}
              </strong>

              <span>
                Administrator
              </span>
            </div>

          </div>

          <button
            className="admin-logout"
            onClick={logout}
          >
            <LogOut size={17} />
            Logout
          </button>

        </div>

      </aside>

      {/* =====================================
          MAIN
      ===================================== */}

      <main className="admin-main">

        <header className="admin-header">

          <div>
            <p className="admin-eyebrow">
              ADMINISTRATION
            </p>

            <h1>
              {activeTab === "overview"
                ? "Dashboard Overview"
                : activeTab === "users"
                ? "User Management"
                : activeTab === "stores"
                ? "Store Management"
                : "Rating Management"}
            </h1>
          </div>

          <div className="admin-header-actions">

            {activeTab === "users" && (
              <button
                className="admin-primary-button"
                onClick={() =>
                  setShowUserModal(true)
                }
              >
                <Plus size={17} />
                Add User
              </button>
            )}

            {activeTab === "stores" && (
              <button
                className="admin-primary-button"
                onClick={() =>
                  setShowStoreModal(true)
                }
              >
                <Plus size={17} />
                Add Store
              </button>
            )}

          </div>

        </header>

        {/* ERROR */}

        {error && (
          <div className="admin-error">
            <span>{error}</span>

            <button
              onClick={() => setError("")}
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* =====================================
            OVERVIEW
        ===================================== */}

        {activeTab === "overview" && (
          <section>

            <div className="admin-stat-grid">

              <div className="admin-stat-card">

                <div className="admin-stat-icon users">
                  <Users size={22} />
                </div>

                <div>
                  <span>
                    Total Users
                  </span>

                  <strong>
                    {dashboard.totalUsers}
                  </strong>
                </div>

              </div>

              <div className="admin-stat-card">

                <div className="admin-stat-icon stores">
                  <Store size={22} />
                </div>

                <div>
                  <span>
                    Total Stores
                  </span>

                  <strong>
                    {dashboard.totalStores}
                  </strong>
                </div>

              </div>

              <div className="admin-stat-card">

                <div className="admin-stat-icon ratings">
                  <Star size={22} />
                </div>

                <div>
                  <span>
                    Total Ratings
                  </span>

                  <strong>
                    {dashboard.totalRatings}
                  </strong>
                </div>

              </div>

            </div>

            <div className="admin-overview-grid">

              <div className="admin-panel">

                <div className="admin-panel-header">

                  <div>
                    <h2>
                      Recent Users
                    </h2>

                    <p>
                      Registered users
                    </p>
                  </div>

                  <button
                    onClick={() =>
                      setActiveTab("users")
                    }
                  >
                    View all
                  </button>

                </div>

                <div className="mini-list">

                  {users
                    .slice(0, 5)
                    .map((item) => (
                      <div
                        className="mini-list-item"
                        key={item.id}
                      >

                        <div className="mini-avatar">
                          {item.name
                            ?.charAt(0)
                            ?.toUpperCase()}
                        </div>

                        <div>
                          <strong>
                            {item.name}
                          </strong>

                          <span>
                            {item.email}
                          </span>
                        </div>

                        <span
                          className={`role-badge ${item.role.toLowerCase()}`}
                        >
                          {item.role}
                        </span>

                      </div>
                    ))}

                </div>

              </div>

              <div className="admin-panel">

                <div className="admin-panel-header">

                  <div>
                    <h2>
                      Stores
                    </h2>

                    <p>
                      Registered stores
                    </p>
                  </div>

                  <button
                    onClick={() =>
                      setActiveTab("stores")
                    }
                  >
                    View all
                  </button>

                </div>

                <div className="mini-list">

                  {stores
                    .slice(0, 5)
                    .map((store) => (
                      <div
                        className="mini-list-item"
                        key={store.id}
                      >

                        <div className="mini-store-icon">
                          <Store size={17} />
                        </div>

                        <div>
                          <strong>
                            {store.name}
                          </strong>

                          <span>
                            {store.address}
                          </span>
                        </div>

                        <span className="mini-rating">
                          ★ {store.rating}
                        </span>

                      </div>
                    ))}

                </div>

              </div>

            </div>

          </section>
        )}

        {/* =====================================
            USERS
        ===================================== */}

        {activeTab === "users" && (
          <section className="admin-panel table-panel">

            <div className="table-toolbar">

              <div className="admin-search">

                <Search size={18} />

                <input
                  type="text"
                  placeholder="Search name, email or address..."
                  value={userSearch}
                  onChange={(event) =>
                    setUserSearch(
                      event.target.value
                    )
                  }
                />

              </div>

              <select
                value={userRole}
                onChange={(event) =>
                  setUserRole(
                    event.target.value
                  )
                }
              >
                <option value="">
                  All Roles
                </option>

                <option value="USER">
                  User
                </option>

                <option value="ADMIN">
                  Admin
                </option>

                <option value="STORE_OWNER">
                  Store Owner
                </option>
              </select>

            </div>

            {usersLoading ? (
              <div className="table-loading">
                Loading users...
              </div>
            ) : (
              <div className="table-wrapper">

                <table>

                  <thead>

                    <tr>

                      <th>
                        <button
                          onClick={() =>
                            toggleUserSort(
                              "name"
                            )
                          }
                        >
                          Name
                          <ArrowUpDown
                            size={14}
                          />
                        </button>
                      </th>

                      <th>
                        <button
                          onClick={() =>
                            toggleUserSort(
                              "email"
                            )
                          }
                        >
                          Email
                          <ArrowUpDown
                            size={14}
                          />
                        </button>
                      </th>

                      <th>
                        <button
                          onClick={() =>
                            toggleUserSort(
                              "address"
                            )
                          }
                        >
                          Address
                          <ArrowUpDown
                            size={14}
                          />
                        </button>
                      </th>

                      <th>
                        <button
                          onClick={() =>
                            toggleUserSort(
                              "role"
                            )
                          }
                        >
                          Role
                          <ArrowUpDown
                            size={14}
                          />
                        </button>
                      </th>

                      <th>Action</th>

                    </tr>

                  </thead>

                  <tbody>

                    {users.map((item) => (
                      <tr key={item.id}>

                        <td>

                          <div className="table-user">

                            <div className="table-avatar">
                              {item.name
                                ?.charAt(0)
                                ?.toUpperCase()}
                            </div>

                            <strong>
                              {item.name}
                            </strong>

                          </div>

                        </td>

                        <td>
                          {item.email}
                        </td>

                        <td>
                          {item.address || "—"}
                        </td>

                        <td>

                          <span
                            className={`role-badge ${item.role.toLowerCase()}`}
                          >
                            {item.role}
                          </span>

                        </td>

                        <td>
                          {item.role === "USER" ? (
                            <button
                              type="button"
                              onClick={() =>
                                deleteUser(
                                  item.id,
                                  item.role,
                                  item.name
                                )
                              }
                              style={{
                                border: "none",
                                background: "#fee2e2",
                                color: "#b91c1c",
                                padding: "8px 12px",
                                borderRadius: "8px",
                                cursor: "pointer",
                                fontWeight: 600,
                              }}
                            >
                              Delete
                            </button>
                          ) : (
                            <span
                              style={{
                                color: "#94a3b8",
                                fontSize: "13px",
                                fontWeight: 600,
                              }}
                            >
                              Protected
                            </span>
                          )}
                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>

                {users.length === 0 && (
                  <div className="table-empty">
                    No users found.
                  </div>
                )}

              </div>
            )}

          </section>
        )}

        {/* =====================================
            STORES
        ===================================== */}

        {activeTab === "stores" && (
          <section className="admin-panel table-panel">

            <div className="table-toolbar">

              <div className="admin-search">

                <Search size={18} />

                <input
                  type="text"
                  placeholder="Search store name, email or address..."
                  value={storeSearch}
                  onChange={(event) =>
                    setStoreSearch(
                      event.target.value
                    )
                  }
                />

              </div>

            </div>

            {storesLoading ? (
              <div className="table-loading">
                Loading stores...
              </div>
            ) : (
              <div className="table-wrapper">

                <table>

                  <thead>

                    <tr>

                      <th>
                        <button
                          onClick={() =>
                            toggleStoreSort(
                              "name"
                            )
                          }
                        >
                          Store
                          <ArrowUpDown
                            size={14}
                          />
                        </button>
                      </th>

                      <th>
                        <button
                          onClick={() =>
                            toggleStoreSort(
                              "email"
                            )
                          }
                        >
                          Email
                          <ArrowUpDown
                            size={14}
                          />
                        </button>
                      </th>

                      <th>
                        <button
                          onClick={() =>
                            toggleStoreSort(
                              "address"
                            )
                          }
                        >
                          Address
                          <ArrowUpDown
                            size={14}
                          />
                        </button>
                      </th>

                      <th>
                        Rating
                      </th>

                    </tr>

                  </thead>

                  <tbody>

                    {stores.map((store) => (
                      <tr key={store.id}>

                        <td>

                          <div className="table-user">

                            <div className="table-store-icon">
                              <Store size={17} />
                            </div>

                            <strong>
                              {store.name}
                            </strong>

                          </div>

                        </td>

                        <td>
                          {store.email}
                        </td>

                        <td>
                          {store.address}
                        </td>

                        <td>

                          <div className="table-rating">

                            <Star
                              size={16}
                              fill="currentColor"
                            />

                            {store.rating
                              .toFixed(1)}

                          </div>

                        </td>

                      </tr>
                    ))}

                  </tbody>

                </table>

                {stores.length === 0 && (
                  <div className="table-empty">
                    No stores found.
                  </div>
                )}

              </div>
            )}

          </section>
        )}

        {/* =====================================
            RATINGS
        ===================================== */}

        {activeTab === "ratings" && (
          <section className="admin-panel table-panel">

            <div className="table-toolbar">
              <div>
                <h2 style={{ margin: 0 }}>
                  Customer Ratings
                </h2>
                <p style={{ margin: "6px 0 0" }}>
                  Review and moderate customer ratings.
                </p>
              </div>

              <div style={{ fontWeight: 600 }}>
                Total: {ratings.length}
              </div>
            </div>

            {ratingsLoading ? (
              <div className="table-loading">
                Loading ratings...
              </div>
            ) : (
              <div className="table-wrapper">

                <table>

                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Store</th>
                      <th>Rating</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {ratings.map((item) => (
                      <tr key={item.id}>

                        <td>
                          <div className="table-user">
                            <div className="table-avatar">
                              {item.user?.name
                                ?.charAt(0)
                                ?.toUpperCase() || "U"}
                            </div>

                            <div>
                              <strong>
                                {item.user?.name || "Unknown User"}
                              </strong>
                              <div
                                style={{
                                  fontSize: "12px",
                                  opacity: 0.7,
                                  marginTop: "3px",
                                }}
                              >
                                {item.user?.email || "—"}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="table-user">
                            <div className="table-store-icon">
                              <Store size={17} />
                            </div>

                            <strong>
                              {item.store?.name || "Unknown Store"}
                            </strong>
                          </div>
                        </td>

                        <td>
                          <div
                            className="table-rating"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "5px",
                            }}
                          >
                            <Star
                              size={16}
                              fill="currentColor"
                            />
                            {item.rating}/5
                          </div>
                        </td>

                        <td>
                          {item.createdAt
                            ? new Date(
                                item.createdAt
                              ).toLocaleDateString()
                            : "—"}
                        </td>

                        <td>
                          <button
                            type="button"
                            onClick={() =>
                              deleteRating(item.id)
                            }
                            style={{
                              border: "none",
                              background: "#fee2e2",
                              color: "#b91c1c",
                              padding: "8px 12px",
                              borderRadius: "8px",
                              cursor: "pointer",
                              fontWeight: 600,
                            }}
                          >
                            Delete
                          </button>
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>

                {ratings.length === 0 && (
                  <div className="table-empty">
                    No ratings found.
                  </div>
                )}

              </div>
            )}

          </section>
        )}

      </main>

      {/* =====================================
          CREATE USER MODAL
      ===================================== */}

      {showUserModal && (
        <div className="modal-overlay">

          <div className="admin-modal">

            <div className="modal-header">

              <div>
                <h2>
                  Create User
                </h2>

                <p>
                  Add a new platform user.
                </p>
              </div>

              <button
                onClick={() =>
                  setShowUserModal(false)
                }
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={createUser}>

              <label>
                Full Name
              </label>

              <input
                name="name"
                value={userForm.name}
                onChange={handleUserChange}
                placeholder="Enter full name"
                required
              />

              <label>
                Email
              </label>

              <input
                type="email"
                name="email"
                value={userForm.email}
                onChange={handleUserChange}
                placeholder="Enter email"
                required
              />

              <label>
                Password
              </label>

              <input
                type="password"
                name="password"
                value={userForm.password}
                onChange={handleUserChange}
                placeholder="Enter password"
                required
              />

              <label>
                Address
              </label>

              <input
                name="address"
                value={userForm.address}
                onChange={handleUserChange}
                placeholder="Enter address"
              />

              <label>
                Role
              </label>

              <select
                name="role"
                value={userForm.role}
                onChange={handleUserChange}
              >
                <option value="USER">
                  User
                </option>

                <option value="ADMIN">
                  Admin
                </option>

                <option value="STORE_OWNER">
                  Store Owner
                </option>
              </select>

              <button
                className="admin-primary-button modal-submit"
                disabled={savingUser}
              >
                {savingUser
                  ? "Creating..."
                  : "Create User"}
              </button>

            </form>

          </div>

        </div>
      )}

      {/* =====================================
          CREATE STORE MODAL
      ===================================== */}

      {showStoreModal && (
        <div className="modal-overlay">

          <div className="admin-modal">

            <div className="modal-header">

              <div>
                <h2>
                  Create Store
                </h2>

                <p>
                  Add a new store to the platform.
                </p>
              </div>

              <button
                onClick={() =>
                  setShowStoreModal(false)
                }
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={createStore}>

              <label>
                Store Name
              </label>

              <input
                name="name"
                value={storeForm.name}
                onChange={handleStoreChange}
                placeholder="Enter store name"
                required
              />

              <label>
                Store Email
              </label>

              <input
                type="email"
                name="email"
                value={storeForm.email}
                onChange={handleStoreChange}
                placeholder="store@example.com"
                required
              />

              <label>
                Address
              </label>

              <input
                name="address"
                value={storeForm.address}
                onChange={handleStoreChange}
                placeholder="Enter store address"
                required
              />

              <label>
                Store Owner ID
              </label>

              <input
                type="number"
                name="ownerId"
                value={storeForm.ownerId}
                onChange={handleStoreChange}
                placeholder="Enter Store Owner user ID"
                required
              />

              <button
                className="admin-primary-button modal-submit"
                disabled={savingStore}
              >
                {savingStore
                  ? "Creating..."
                  : "Create Store"}
              </button>

            </form>

          </div>

        </div>
      )}

    </div>
  );
};

export default AdminPage;