export function validateEmail(email) {
  // Standard regular expression for email validation
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (regex.test(email)) {
    return "";
  }

  return "Email Is Invalid !";
}

export function validateUsernameOrEmail(email) {
  const regex =
    /^(?:[a-zA-Z][a-zA-Z0-9_]{5,19}|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$/;

  if (regex.test(email)) {
    return "";
  }

  return "Username Or Email Is Invalid !";
}

export function validateName(name, field) {
  // Regex allows uppercase, lowercase letters, spaces, and hyphens
  const namePattern = /^[a-zA-Z\s-]+$/;

  if (!name || name.trim().length < 2) {
    return `${field} Should Have Alteast 2 Characters !`;
  }

  if (!namePattern.test(name)) {
    return `${field} Only Should Contain Letters !`;
  }

  return "";
}

export function validateUsername(username) {
  // 1. Length check: 3 to 30 characters
  if (!username || username.length < 3 || username.length > 30) {
    return "Username Should Be In Between 3 And 30 Characters !";
  }

  // 2. Regex Breakdown:
  // ^[a-zA-Z0-9._]+$ : Only alphanumeric, dot, or underscore
  // (?!.*[_.]{2})   : No consecutive dots or underscores
  // ^[^._]          : Cannot start with . or _
  // [^._]$          : Cannot end with . or _
  const regex = /^(?!.*[_.]{2})[^._](?!.*[_.]{2})[a-zA-Z0-9._]+[^._]$/;

  if (regex.test(username)) {
    return "";
  }

  return "Username Is Invalid It Only Should Contain Letters, Numbers And Underscore !";
}

export function validationPassword(password) {
  // Requirements: 8+ chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
  const regex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@#$!%*?&]{7,}$/;

  if (regex.test(password)) return "";

  return "Password Must Have 8 Characters With Combination Of Letters, Number & Special Characters !";
}

export function validationConfirmPassword(password, confirm_password) {
  // Requirements: 8+ chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
  const regex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@#$!%*?&]{7,}$/;

  if (regex.test(password) && password == confirm_password) return "";

  if (!regex.test(password)) {
    return "Password Must Have 8 Characters With Combination Of Letters, Number & Special Characters !";
  }
  return "Password And Confirm Password Should Be Same";
}

export function validateDOB(date_of_birth) {
  const dob = new Date(date_of_birth);
  const today = new Date();

  // 1. Check if the string is a valid date
  if (isNaN(dob.getTime())) {
    return "Invalid date format.";
  }

  // 2. Clear the time part of today's date for an accurate comparison
  today.setHours(0, 0, 0, 0);

  // 3. Compare the input to the current date
  if (dob > today) {
    return "Date of birth cannot be in the future.";
  }

  return "";
}

export function validateCaptcha(input) {
  const numbersOnly = /^\d+$/;

  if (!numbersOnly.test(input)) {
    return "CAPTCHA must contain only numbers.";
  }

  return "";
}

export function validateVerificationCode(code) {
  // Regex: matches exactly 6 alphanumeric characters
  const regex = /^[a-zA-Z0-9]{6}$/;

  if (regex.test(code)) {
    return "";
  }

  return "Enter Valid Verification Code It Only Should Contain Number & Character !";
}

export function validateOtp(input) {
  const otpRegex = /^\d{6}$/;

  if (!otpRegex.test(input)) {
    return "OTP must be exactly 6 digits.";
  }

  return "";
}
