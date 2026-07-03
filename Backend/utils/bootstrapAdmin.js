import User from "../models/User.js";

const getDefaultAdminConfig = () => ({
  name: process.env.DEFAULT_MAIN_ADMIN_NAME || "Main Admin",
  email: process.env.DEFAULT_MAIN_ADMIN_EMAIL || "admin@youthsports.local",
  password: process.env.DEFAULT_MAIN_ADMIN_PASSWORD || "Admin@12345",
});

export const ensureDefaultMainAdmin = async () => {
  const existingMainAdmin = await User.findOne({ role: "MainAdmin" });

  if (existingMainAdmin) {
    return existingMainAdmin;
  }

  const defaultAdmin = getDefaultAdminConfig();
  const emailOwner = await User.findOne({ email: defaultAdmin.email });

  if (emailOwner) {
    console.warn(
      `Default main admin bootstrap skipped because ${defaultAdmin.email} is already assigned to ${emailOwner.role}.`
    );
    return null;
  }

  const createdAdmin = await User.create({
    name: defaultAdmin.name,
    email: defaultAdmin.email,
    password: defaultAdmin.password,
    role: "MainAdmin",
    approvalStatus: "Approved",
  });

  console.log(`Default main admin account created for ${createdAdmin.email}`);

  return createdAdmin;
};

export default getDefaultAdminConfig;
