const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const specialCharRegex = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/;
const uppercaseRegex = /[A-Z]/;

function validateSignup({ name, email, password, address }) {
  const errors = [];
  if (!name || name.length < 20 || name.length > 60) {
    errors.push('Name must be between 20 and 60 characters');
  }
  if (!email || !emailRegex.test(email)) {
    errors.push('Please enter a valid email address');
  }
  if (!password || password.length < 8 || password.length > 16) {
    errors.push('Password must be between 8 and 16 characters');
  } else {
    if (!uppercaseRegex.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (!specialCharRegex.test(password)) {
      errors.push('Password must contain at least one special character');
    }
  }
  if (address && address.length > 400) {
    errors.push('Address must not exceed 400 characters');
  }
  return errors;
}

function validateLogin({ email, password }) {
  const errors = [];
  if (!email) errors.push('Email is required');
  if (!password) errors.push('Password is required');
  return errors;
}

function validatePasswordChange({ currentPassword, newPassword }) {
  const errors = [];
  if (!currentPassword) errors.push('Current password is required');
  if (!newPassword || newPassword.length < 8 || newPassword.length > 16) {
    errors.push('New password must be between 8 and 16 characters');
  } else {
    if (!uppercaseRegex.test(newPassword)) {
      errors.push('New password must contain at least one uppercase letter');
    }
    if (!specialCharRegex.test(newPassword)) {
      errors.push('New password must contain at least one special character');
    }
  }
  return errors;
}

function validateUserCreation({ name, email, password, address, role }) {
  const errors = validateSignup({ name, email, password, address });
  if (!role || !['admin', 'normal', 'store_owner'].includes(role)) {
    errors.push('Role must be admin, normal, or store_owner');
  }
  return errors;
}

function validateStoreCreation({ name, email, address }) {
  const errors = [];
  if (!name || name.trim().length === 0) errors.push('Store name is required');
  if (!email || !emailRegex.test(email)) errors.push('Please enter a valid store email');
  if (!address || address.trim().length === 0) errors.push('Store address is required');
  if (address && address.length > 400) errors.push('Address must not exceed 400 characters');
  return errors;
}

module.exports = {
  validateSignup,
  validateLogin,
  validatePasswordChange,
  validateUserCreation,
  validateStoreCreation,
};
