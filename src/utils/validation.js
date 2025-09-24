// Updated src/utils/validation.js
export const validateUserForm = (formData) => {
  const errors = {}

  // Name validation
  if (!formData.name || formData.name.trim() === '') {
    errors.name = 'Name is required'
  } else if (formData.name.length < 2) {
    errors.name = 'Name must be at least 2 characters long'
  } else if (!/^[a-zA-Z\s]+$/.test(formData.name.trim())) {
    errors.name = 'Name can only contain letters and spaces'
  }

  // Email validation
  if (!formData.email || formData.email.trim() === '') {
    errors.email = 'Email is required'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    errors.email = 'Please enter a valid email address'
  }

  // Department validation
  if (!formData.department || formData.department.trim() === '') {
    errors.department = 'Department is required'
  }

  return errors
}