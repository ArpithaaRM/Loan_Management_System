import * as userService from "../services/user.service.js";

export const getUserDashboard = async (req, res) => {
  try {
    const { userId } = req.params;
    const dashboard = await userService.getUserDashboard(userId);
    res.json(dashboard);
  } catch (err) {
    res.status(500).json({ error: "Failed to load user dashboard", details: err.message });
  }
};
