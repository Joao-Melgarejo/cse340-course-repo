import bcrypt from "bcrypt";
import { body, validationResult } from "express-validator";
import { authenticateUser, createUser, getAllUsers } from "../models/users.js";
import { getVolunteerProjects } from "../models/volunteers.js";

const emailValidation = body("email")
  .isString()
  .withMessage("Enter your email address.")
  .bail()
  .trim()
  .isLength({ max: 100 })
  .withMessage("Email must be at most 100 characters.")
  .bail()
  .isEmail()
  .withMessage("Enter a valid email address.")
  .bail()
  .customSanitizer((email) => email.toLowerCase());

const passwordValidation = body("password")
  .isString()
  .withMessage("Enter your password.")
  .bail()
  .notEmpty()
  .withMessage("Enter your password.")
  .bail()
  .custom((password) => Buffer.byteLength(password, "utf8") <= 72)
  .withMessage("Password must be at most 72 bytes.");

const registrationValidation = [
  body("name")
    .isString()
    .withMessage("Enter your name.")
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("Name must contain 1 to 100 characters."),
  emailValidation,
  passwordValidation,
];

const loginValidation = [emailValidation, passwordValidation];

const formValue = (value) => (typeof value === "string" ? value : "");

const showUserRegistrationForm = (req, res) => {
  res.render("register", { title: "Register", name: "", email: "" });
};

const processUserRegistrationForm = async (req, res) => {
  const { name, email, password } = req.body ?? {};
  const viewData = {
    title: "Register",
    name: formValue(name),
    email: formValue(email),
  };
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    for (const { msg } of errors.array({ onlyFirstError: true }))
      req.flash("error", msg);
    return res.status(400).render("register", viewData);
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    await createUser(name, email, passwordHash);
  } catch (error) {
    if (error.code !== "23505" || error.constraint !== "users_email_key")
      throw error;
    req.flash("error", "An account with that email already exists.");
    return res.status(409).render("register", viewData);
  }

  req.flash("success", "Registration successful! Please log in.");
  return res.redirect(303, "/");
};

const showLoginForm = (req, res) => {
  res.render("login", { title: "Login" });
};

const processLoginForm = async (req, res, next) => {
  const user = validationResult(req).isEmpty()
    ? await authenticateUser(req.body.email, req.body.password)
    : null;

  if (!user) {
    req.flash("error", "Invalid email or password.");
    return res.redirect(303, "/login");
  }

  req.session.regenerate((error) => {
    if (error) return next(error);

    req.session.user = user;
    req.flash("success", "Login successful!");
    if (res.locals.NODE_ENV === "development") {
      console.log("User logged in:", user.user_id);
    }

    req.session.save((saveError) => {
      if (saveError) return next(saveError);
      return res.redirect(303, "/dashboard");
    });
  });
};

const showLogoutForm = (req, res) => {
  if (!req.session.user) return res.redirect(303, "/login");
  return res.render("logout", { title: "Logout" });
};

const processLogout = (req, res, next) => {
  // Regeneration destroys the previous session and provides a new one for flash.
  req.session.regenerate((error) => {
    if (error) return next(error);

    req.flash("success", "Logout successful!");
    req.session.save((saveError) => {
      if (saveError) return next(saveError);
      return res.redirect(303, "/login");
    });
  });
};

const redirectToLogin = (req, res) => {
  req.flash("error", "You must be logged in to access this page.");
  return res.redirect(303, "/login");
};

const requireLogin = (req, res, next) => {
  if (!req.session.user) return redirectToLogin(req, res);
  return next();
};

const requireRole =
  (role, deniedPath = "/") =>
  (req, res, next) => {
    const user = req.session.user;
    if (!user) return redirectToLogin(req, res);
    if (user.role_name === role) return next();

    req.flash("error", "You do not have permission to access this page.");
    return res.redirect(303, deniedPath);
  };

const showDashboard = async (req, res) => {
  const { user_id, name, email } = req.session.user;
  const projects = await getVolunteerProjects(user_id);
  res.set("Cache-Control", "no-store");
  res.render("dashboard", { title: "Dashboard", name, email, projects });
};

const showUsersPage = async (req, res) => {
  const users = await getAllUsers();
  res.set("Cache-Control", "no-store");
  res.render("users", { title: "Registered Users", users });
};

export {
  registrationValidation,
  loginValidation,
  showUserRegistrationForm,
  processUserRegistrationForm,
  showLoginForm,
  processLoginForm,
  showLogoutForm,
  processLogout,
  requireLogin,
  requireRole,
  showDashboard,
  showUsersPage,
};
