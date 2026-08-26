import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    address: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    // Name validation
    if (formData.name.trim().length < 20) {
      setError("Name must be at least 20 characters.");
      return;
    }

    if (formData.name.trim().length > 60) {
      setError("Name cannot exceed 60 characters.");
      return;
    }

    // Address validation
    if (formData.address.trim().length > 400) {
      setError("Address cannot exceed 400 characters.");
      return;
    }

    // Password validation
    const passwordRegex =
      /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

    if (!passwordRegex.test(formData.password)) {
      setError(
        "Password must be 8-16 characters and contain at least one uppercase letter and one special character."
      );
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/register", {
        ...formData,
        name: formData.name.trim(),
        address: formData.address.trim(),
      });

      setSuccess(
        "Registration successful! Redirecting to login..."
      );

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card register-card">

        <div className="brand">
          <div className="brand-icon">
            ★
          </div>

          <h1>StoreRate</h1>

          <p>
            Create your account
          </p>
        </div>

        <h2>Create account</h2>

        <p className="subtitle">
          Join StoreRate and start rating stores
        </p>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {success && (
          <div className="success-message">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <label>Full Name</label>

          <input
            type="text"
            name="name"
            placeholder="Enter your full name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <small>
            Minimum 20 characters, maximum 60
          </small>

          <label>Email</label>

          <input
            type="email"
            name="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Address</label>

          <textarea
            name="address"
            placeholder="Enter your address"
            value={formData.address}
            onChange={handleChange}
            maxLength={400}
            required
          />

          <small>
            Maximum 400 characters
          </small>

          <label>Password</label>

          <input
            type="password"
            name="password"
            placeholder="Create a password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <small>
            8-16 characters • uppercase • special character
          </small>

          <button
            type="submit"
            className="primary-button"
            disabled={loading}
          >
            {loading
              ? "Creating account..."
              : "Create Account"}
          </button>

        </form>

        <div className="auth-footer">
          Already have an account?

          <button
            type="button"
            className="link-button"
            onClick={() => navigate("/login")}
          >
            Sign in
          </button>
        </div>

      </div>
    </div>
  );
};

export default Register;