import { useState, useEffect } from "react";
import { IconClose } from "./Icons.jsx";
import api, { setAuthSession, sanitizeUser } from "./api.js";

export default function AuthModal({
  isOpen,
  onClose,
  onLoginSuccess,
  defaultMode = "login", // 'login' | 'register'
  prefillEmail = "",
  onModeChange,
}) {
  const [mode, setMode] = useState(defaultMode); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode]);

  useEffect(() => {
    if (isOpen) {
      setError("");
      setSuccess("");
      setSubmitting(false);
      if (prefillEmail) {
        setEmailOrPhone(prefillEmail);
        setPassword("");
      }
    }
  }, [isOpen, prefillEmail]);

  const switchMode = (newMode) => {
    setMode(newMode);
    setError("");
    setSuccess("");
    if (onModeChange) {
      onModeChange(newMode);
    }
  };

  // Form Fields
  const [name, setName] = useState("");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [password, setPassword] = useState("");

  if (!isOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const identifier = emailOrPhone.trim();
    if (!identifier || !password) {
      setError("Please enter your email or phone number and password.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await api.login({
        emailOrPhone: identifier,
        password,
      });

      const safeUser = sanitizeUser(data.user);
      setAuthSession(data.token, safeUser);
      setSuccess(`Welcome back, ${safeUser.name}`);
      setPassword("");

      setTimeout(() => {
        onLoginSuccess(safeUser, data.token);
        onClose();
      }, 350);
    } catch (err) {
      setError(err.message || "Invalid credentials. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim() || (!emailOrPhone.trim() && !phone.trim()) || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await api.register({
        name: name.trim(),
        email: emailOrPhone.trim() || undefined,
        phone: phone.trim() || undefined,
        businessName: businessName.trim() || undefined,
        password,
      });

      const safeUser = sanitizeUser(data.user);
      setAuthSession(data.token, safeUser);
      setSuccess("Account registered successfully. Signing you in...");
      setPassword("");

      setTimeout(() => {
        onLoginSuccess(safeUser, data.token);
        onClose();
      }, 450);
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="auth-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="auth-close" onClick={onClose} aria-label="Close dialog">
          <IconClose size={16} />
        </button>

        {/* Header Branding */}
        <div className="auth-header">
          <img src="/logo.jpg" alt="Amardeep Logo" className="auth-logo" />
          <h2>Amardeep Dupatta House</h2>
          <p>{mode === "login" ? "Sign in to your wholesale or buyer account" : "Create a new boutique or wholesale account"}</p>
        </div>

        {/* Tab Switcher */}
        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            className={`auth-tab ${mode === "login" ? "active" : ""}`}
            onClick={() => switchMode("login")}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            className={`auth-tab ${mode === "register" ? "active" : ""}`}
            onClick={() => switchMode("register")}
          >
            Register
          </button>
        </div>

        {/* Alerts */}
        {error && <div className="auth-alert error" role="alert">{error}</div>}
        {success && <div className="auth-alert success" role="status">{success}</div>}

        {/* Form Body */}
        {mode === "login" ? (
          <form onSubmit={handleLogin} className="auth-form">
            <div className="auth-field">
              <label htmlFor="auth-email-input">Email or Phone Number</label>
              <input
                id="auth-email-input"
                type="text"
                placeholder="Enter your email or phone number"
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                autoComplete="username"
                disabled={submitting}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="auth-pwd-input">Password</label>
              <div className="pwd-wrap">
                <input
                  id="auth-pwd-input"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  disabled={submitting}
                  required
                />
                <button
                  type="button"
                  className="pwd-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button type="submit" className="auth-submit" disabled={submitting}>
              {submitting ? "Signing In..." : "Sign In to Account"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="auth-form">
            <div className="auth-field">
              <label htmlFor="reg-name">Full Name *</label>
              <input
                id="reg-name"
                type="text"
                placeholder="e.g. Rajesh Patel"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="auth-row">
              <div className="auth-field">
                <label htmlFor="reg-email">Email Address *</label>
                <input
                  id="reg-email"
                  type="email"
                  placeholder="name@example.com"
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="reg-phone">WhatsApp / Phone *</label>
                <input
                  id="reg-phone"
                  type="tel"
                  placeholder="10-digit mobile"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="reg-biz">Boutique / Shop Name (Optional)</label>
              <input
                id="reg-biz"
                type="text"
                placeholder="e.g. Surat Sarees (Optional)"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
            </div>

            <div className="auth-field">
              <label htmlFor="reg-pwd">Password *</label>
              <div className="pwd-wrap">
                <input
                  id="reg-pwd"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="pwd-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button type="submit" className="auth-submit" disabled={submitting}>
              {submitting ? "Creating Account..." : "Complete Registration"}
            </button>
          </form>
        )}

        <div className="auth-footer">
          <p>
            {mode === "login" ? (
              <>
                Need an account?{" "}
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => switchMode("register")}
                >
                  Register here
                </button>
              </>
            ) : (
              <>
                Already registered?{" "}
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => switchMode("login")}
                >
                  Sign in here
                </button>
              </>
            )}
          </p>
        </div>
      </div>

      <style>{authCss}</style>
    </div>
  );
}

const authCss = `
.auth-overlay {
  position: fixed;
  inset: 0;
  background: rgba(28, 25, 23, 0.65);
  backdrop-filter: blur(8px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}
.auth-card {
  background: #FFFFFF;
  border-radius: 8px;
  width: 100%;
  max-width: 460px;
  max-height: 94vh;
  overflow-y: auto;
  box-shadow: 0 16px 40px rgba(28, 25, 23, 0.14);
  border: 1px solid #E8E2D9;
  position: relative;
  padding: 30px 26px;
  font-family: 'Montserrat', -apple-system, BlinkMacSystemFont, sans-serif;
  color: #1C1917;
}
.auth-close {
  position: absolute;
  top: 14px;
  right: 14px;
  background: #FAF8F5;
  border: 1px solid #E8E2D9;
  width: 30px;
  height: 30px;
  border-radius: 4px;
  cursor: pointer;
  color: #78716C;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s cubic-bezier(0.22, 1, 0.36, 1);
}
.auth-close:hover {
  background: #F4EFEA;
  color: #7A1C2E;
  border-color: rgba(122, 28, 46, 0.3);
}

.auth-header {
  text-align: center;
  margin-bottom: 20px;
}
.auth-logo {
  height: 52px;
  width: auto;
  border-radius: 8px;
  border: 1px solid rgba(197, 160, 89, 0.45);
  background: #FFFFFF;
  padding: 3px 18px;
  margin-bottom: 12px;
  object-fit: contain;
}
.auth-header h2 {
  font-family: 'Cormorant', Georgia, serif;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: 1.5px;
  color: #7A1C2E;
  margin: 0 0 4px;
}
.auth-header p {
  font-size: 12.5px;
  color: #78716C;
  margin: 0;
}

.auth-tabs {
  display: flex;
  background: #FAF8F5;
  border: 1px solid #E8E2D9;
  border-radius: 4px;
  padding: 3px;
  margin-bottom: 18px;
}
.auth-tab {
  flex: 1;
  padding: 8px 12px;
  border: none;
  background: transparent;
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  color: #78716C;
  cursor: pointer;
  border-radius: 3px;
  transition: all 0.15s;
}
.auth-tab.active {
  background: #FFFFFF;
  color: #7A1C2E;
  font-weight: 600;
  border: 1px solid #E8E2D9;
}

.auth-alert {
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  margin-bottom: 14px;
}
.auth-alert.error {
  background: #FEF2F2;
  color: #991B1B;
  border: 1px solid #FECACA;
}
.auth-alert.success {
  background: #F0FDF4;
  color: #166534;
  border: 1px solid #BBF7D0;
}

.auth-admin-row {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
}
.auth-admin-sep {
  display: flex;
  align-items: center;
  width: 100%;
  color: #A8A29E;
  font-size: 10.5px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.auth-admin-sep::before,
.auth-admin-sep::after {
  content: "";
  flex: 1;
  border-bottom: 1px solid #E8E2D9;
}
.auth-admin-sep::before {
  margin-right: 10px;
}
.auth-admin-sep::after {
  margin-left: 10px;
}
.auth-admin-portal-btn {
  width: 100%;
  padding: 9px 14px;
  background: #FAF8F5;
  border: 1px solid #E8E2D9;
  border-radius: 4px;
  font-family: inherit;
  font-size: 12px;
  font-weight: 500;
  color: #57534E;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  transition: all 0.15s ease;
}
.auth-admin-portal-btn:hover {
  background: #F4EFEA;
  border-color: rgba(122, 28, 46, 0.35);
  color: #7A1C2E;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.auth-row {
  display: flex;
  gap: 10px;
}
@media (max-width: 480px) {
  .auth-row {
    flex-direction: column;
    gap: 12px;
  }
}
.auth-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  flex: 1;
}
.auth-field label {
  font-size: 10.5px;
  font-weight: 600;
  color: #57534E;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.auth-field input, .auth-select {
  width: 100%;
  padding: 9px 12px;
  border: 1px solid #E8E2D9;
  border-radius: 4px;
  font-family: inherit;
  font-size: 12.5px;
  background: #FFFFFF;
  color: #1C1917;
  transition: border-color 0.15s;
  box-sizing: border-box;
}
.auth-field input:focus, .auth-select:focus {
  outline: none;
  border-color: #7A1C2E;
  box-shadow: 0 0 0 2px rgba(122, 28, 46, 0.1);
}

.pwd-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.pwd-wrap input {
  padding-right: 50px;
}
.pwd-toggle {
  position: absolute;
  right: 8px;
  background: none;
  border: none;
  font-size: 11px;
  font-weight: 500;
  color: #78716C;
  cursor: pointer;
  padding: 4px;
}
.pwd-toggle:hover {
  color: #7A1C2E;
}
.hint-row {
  display: flex;
  justify-content: flex-end;
  font-size: 10.5px;
  color: #78716C;
  margin-top: 2px;
}

.auth-submit {
  margin-top: 6px;
  background: #7A1C2E;
  color: #FFFFFF;
  padding: 11px 16px;
  border: none;
  border-radius: 4px;
  font-weight: 500;
  font-size: 13px;
  cursor: pointer;
  letter-spacing: 0.02em;
  transition: all 0.15s cubic-bezier(0.22, 1, 0.36, 1);
}
.auth-submit:hover {
  background: #932238;
}

.auth-footer {
  margin-top: 18px;
  text-align: center;
  font-size: 12px;
  color: #78716C;
  border-top: 1px solid #E8E2D9;
  padding-top: 12px;
}
.auth-link-btn {
  background: none;
  border: none;
  font-weight: 600;
  color: #7A1C2E;
  cursor: pointer;
  text-decoration: underline;
  padding: 0;
  font-size: inherit;
  font-family: inherit;
}
`;
