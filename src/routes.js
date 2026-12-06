import express from "express";
import { showHomePage } from "./controllers/index.js";
import {
  showOrganizationsPage,
  showOrganizationDetailsPage,
  showNewOrganizationForm,
  processNewOrganizationForm,
  showEditOrganizationForm,
  processEditOrganizationForm,
  organizationValidation,
  logoValidation,
} from "./controllers/organizations.js";
import {
  showProjectsPage,
  showProjectDetailsPage,
  showNewProjectForm,
  processNewProjectForm,
  showEditProjectForm,
  processEditProjectForm,
  projectValidation,
  volunteerForProject,
  cancelVolunteering,
} from "./controllers/projects.js";
import {
  showCategoriesPage,
  showCategoryDetailsPage,
  showAssignCategoriesForm,
  processAssignCategoriesForm,
  categoryValidation,
  showNewCategoryForm,
  processNewCategoryForm,
  showEditCategoryForm,
  processEditCategoryForm,
} from "./controllers/categories.js";
import { testErrorPage } from "./controllers/errors.js";
import {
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
} from "./controllers/users.js";
import { validateId } from "./middleware/validate-id.js";

const router = express.Router();
const requireAdmin = requireRole("admin");

router.get("/", showHomePage);
router.get("/register", showUserRegistrationForm);
router.post("/register", registrationValidation, processUserRegistrationForm);
router.get("/login", showLoginForm);
router.post("/login", loginValidation, processLoginForm);
router.get("/logout", showLogoutForm);
router.post("/logout", requireLogin, processLogout);
router.get("/dashboard", requireLogin, showDashboard);
router.get("/users", requireRole("admin", "/dashboard"), showUsersPage);
router.get("/organizations", showOrganizationsPage);
router.get("/organization/:id", validateId, showOrganizationDetailsPage);
router.get("/projects", showProjectsPage);
router.get("/project/:id", validateId, showProjectDetailsPage);
router.post(
  "/project/:id/volunteer",
  requireLogin,
  validateId,
  volunteerForProject,
);
router.post(
  "/project/:id/volunteer/cancel",
  requireLogin,
  validateId,
  cancelVolunteering,
);
router.get("/categories", showCategoriesPage);
router.get("/category/:id", validateId, showCategoryDetailsPage);
router.get("/new-category", requireAdmin, showNewCategoryForm);
router.post(
  "/new-category",
  requireAdmin,
  categoryValidation,
  processNewCategoryForm,
);
router.get(
  "/edit-category/:id",
  requireAdmin,
  validateId,
  showEditCategoryForm,
);
router.post(
  "/edit-category/:id",
  requireAdmin,
  validateId,
  categoryValidation,
  processEditCategoryForm,
);
router.get("/new-organization", requireAdmin, showNewOrganizationForm);
router.post(
  "/new-organization",
  requireAdmin,
  organizationValidation,
  processNewOrganizationForm,
);
router.get(
  "/edit-organization/:id",
  requireAdmin,
  validateId,
  showEditOrganizationForm,
);
router.post(
  "/edit-organization/:id",
  requireAdmin,
  validateId,
  organizationValidation,
  logoValidation,
  processEditOrganizationForm,
);
router.get("/new-project", requireAdmin, showNewProjectForm);
router.post(
  "/new-project",
  requireAdmin,
  projectValidation,
  processNewProjectForm,
);
router.get("/edit-project/:id", requireAdmin, validateId, showEditProjectForm);
router.post(
  "/edit-project/:id",
  requireAdmin,
  validateId,
  projectValidation,
  processEditProjectForm,
);
router.get(
  "/assign-categories/:projectId",
  requireAdmin,
  validateId,
  showAssignCategoriesForm,
);
router.post(
  "/assign-categories/:projectId",
  requireAdmin,
  validateId,
  processAssignCategoriesForm,
);
router.get("/test-error", testErrorPage);

export default router;
