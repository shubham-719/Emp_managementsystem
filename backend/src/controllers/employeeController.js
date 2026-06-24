import Employee from "../models/Employee.js";

function buildEmployeeQuery(search) {
  if (!search) {
    return {};
  }

  const expression = new RegExp(search, "i");
  return {
    $or: [
      { employeeId: expression },
      { name: expression },
      { email: expression },
      { department: expression },
      { role: expression },
      { status: expression }
    ]
  };
}

export async function getEmployees(req, res, next) {
  try {
    const employees = await Employee.find(buildEmployeeQuery(req.query.search))
      .sort({ createdAt: -1 })
      .lean();

    res.json(employees);
  } catch (error) {
    next(error);
  }
}

export async function getEmployee(req, res, next) {
  try {
    const employee = await Employee.findById(req.params.id).lean();
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.json(employee);
  } catch (error) {
    next(error);
  }
}

export async function createEmployee(req, res, next) {
  try {
    const employee = await Employee.create(req.body);
    res.status(201).json(employee);
  } catch (error) {
    if (error.code === 11000) {
      error.status = 409;
      error.message = "Employee ID or email already exists";
    }
    next(error);
  }
}

export async function updateEmployee(req, res, next) {
  try {
    const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.json(employee);
  } catch (error) {
    if (error.code === 11000) {
      error.status = 409;
      error.message = "Employee ID or email already exists";
    }
    next(error);
  }
}

export async function deleteEmployee(req, res, next) {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function getEmployeeStats(_req, res, next) {
  try {
    const [total, active, onLeave, inactive, departments] = await Promise.all([
      Employee.countDocuments(),
      Employee.countDocuments({ status: "Active" }),
      Employee.countDocuments({ status: "On Leave" }),
      Employee.countDocuments({ status: "Inactive" }),
      Employee.distinct("department")
    ]);

    res.json({
      total,
      active,
      onLeave,
      inactive,
      departments: departments.length
    });
  } catch (error) {
    next(error);
  }
}
