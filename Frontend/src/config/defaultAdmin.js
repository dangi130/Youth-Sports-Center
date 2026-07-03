const defaultAdminCredentials = {
  name: import.meta.env.VITE_DEFAULT_MAIN_ADMIN_NAME || "Main Admin",
  email: import.meta.env.VITE_DEFAULT_MAIN_ADMIN_EMAIL || "admin@youthsports.local",
  password: import.meta.env.VITE_DEFAULT_MAIN_ADMIN_PASSWORD || "Admin@12345",
};

export default defaultAdminCredentials;
