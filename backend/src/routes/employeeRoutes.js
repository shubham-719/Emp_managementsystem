import { Router } from "express";
import {
  createEmployee,
  deleteEmployee,
  getEmployee,
  getEmployeeStats,
  getEmployees,
  updateEmployee
} from "../controllers/employeeController.js";

const router = Router();

router.get("/stats", getEmployeeStats);
router.get("/", getEmployees);
router.post("/", createEmployee);
router.get("/:id", getEmployee);
router.put("/:id", updateEmployee);
router.delete("/:id", deleteEmployee);

export default router;
