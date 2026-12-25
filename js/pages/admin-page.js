import { initLayout } from "../ui/layout.js";
import { requireAdmin } from "../services/auth-service.js";

initLayout();
requireAdmin("index.html");
