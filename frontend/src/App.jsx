import { useEffect, useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  Edit3,
  IndianRupee,
  Plus,
  Search,
  Trash2,
  UserRound,
  UsersRound,
  X
} from "lucide-react";
import {
  createEmployee,
  deleteEmployee,
  fetchEmployees,
  fetchStats,
  updateEmployee
} from "./api.js";

const emptyForm = {
  employeeId: "",
  name: "",
  email: "",
  phone: "",
  department: "",
  role: "",
  joiningDate: "",
  salary: "",
  status: "Active",
  address: ""
};

function toDateInput(value) {
  if (!value) {
    return "";
  }
  return new Date(value).toISOString().slice(0, 10);
}

function App() {
  const [employees, setEmployees] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, onLeave: 0, inactive: 0, departments: 0 });
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const visibleEmployees = useMemo(() => employees, [employees]);

  async function loadData(searchText = search) {
    setLoading(true);
    setError("");
    try {
      const [employeeData, statsData] = await Promise.all([fetchEmployees(searchText), fetchStats()]);
      setEmployees(employeeData);
      setStats(statsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData("");
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadData(search);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function startEdit(employee) {
    setEditingId(employee._id);
    setForm({
      employeeId: employee.employeeId,
      name: employee.name,
      email: employee.email,
      phone: employee.phone,
      department: employee.department,
      role: employee.role,
      joiningDate: toDateInput(employee.joiningDate),
      salary: employee.salary,
      status: employee.status,
      address: employee.address || ""
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function submitEmployee(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      ...form,
      salary: Number(form.salary)
    };

    try {
      if (editingId) {
        await updateEmployee(editingId, payload);
      } else {
        await createEmployee(payload);
      }
      resetForm();
      await loadData(search);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeEmployee(employee) {
    const confirmed = window.confirm(`Delete ${employee.name}?`);
    if (!confirmed) {
      return;
    }

    setError("");
    try {
      await deleteEmployee(employee._id);
      await loadData(search);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="app-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">MERN Stack</p>
          <h1>Employee Management System</h1>
          <p className="hero-copy">Manage employee records, departments, status, salary and contact details from one clean dashboard.</p>
        </div>
        <div className="hero-panel">
          <div className="panel-icon">
            <UsersRound size={28} />
          </div>
          <span>Total Employees</span>
          <strong>{stats.total}</strong>
        </div>
      </section>

      <section className="stats-grid" aria-label="Employee summary">
        <StatCard icon={<CheckCircle2 />} label="Active" value={stats.active} />
        <StatCard icon={<CalendarDays />} label="On Leave" value={stats.onLeave} />
        <StatCard icon={<UserRound />} label="Inactive" value={stats.inactive} />
        <StatCard icon={<Building2 />} label="Departments" value={stats.departments} />
      </section>

      {error ? <div className="alert">{error}</div> : null}

      <section className="workspace">
        <form className="employee-form" onSubmit={submitEmployee}>
          <div className="section-title">
            <h2>{editingId ? "Update Employee" : "Add Employee"}</h2>
            {editingId ? (
              <button className="icon-button" type="button" onClick={resetForm} aria-label="Cancel edit" title="Cancel edit">
                <X size={18} />
              </button>
            ) : null}
          </div>

          <div className="form-grid">
            <Field label="Employee ID" name="employeeId" value={form.employeeId} onChange={updateField} required />
            <Field label="Full Name" name="name" value={form.name} onChange={updateField} required />
            <Field label="Email" type="email" name="email" value={form.email} onChange={updateField} required />
            <Field label="Phone" name="phone" value={form.phone} onChange={updateField} required />
            <Field label="Department" name="department" value={form.department} onChange={updateField} required />
            <Field label="Role" name="role" value={form.role} onChange={updateField} required />
            <Field label="Joining Date" type="date" name="joiningDate" value={form.joiningDate} onChange={updateField} required />
            <Field label="Salary" type="number" name="salary" value={form.salary} onChange={updateField} min="0" required />
            <label>
              Status
              <select name="status" value={form.status} onChange={updateField}>
                <option>Active</option>
                <option>On Leave</option>
                <option>Inactive</option>
              </select>
            </label>
            <label className="span-2">
              Address
              <textarea name="address" value={form.address} onChange={updateField} rows="3" />
            </label>
          </div>

          <button className="primary-button" type="submit" disabled={saving}>
            <Plus size={18} />
            {saving ? "Saving..." : editingId ? "Save Changes" : "Add Employee"}
          </button>
        </form>

        <section className="employee-list">
          <div className="list-header">
            <div className="section-title">
              <h2>Employees</h2>
              <span>{visibleEmployees.length} records</span>
            </div>
            <label className="search-box">
              <Search size={18} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search employees" />
            </label>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Salary</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="empty-row">Loading employees...</td>
                  </tr>
                ) : visibleEmployees.length ? (
                  visibleEmployees.map((employee) => (
                    <tr key={employee._id}>
                      <td>
                        <div className="employee-cell">
                          <strong>{employee.name}</strong>
                          <span>{employee.employeeId} | {employee.email}</span>
                        </div>
                      </td>
                      <td>{employee.department}</td>
                      <td>{employee.role}</td>
                      <td>
                        <span className={`status ${employee.status.toLowerCase().replaceAll(" ", "-")}`}>{employee.status}</span>
                      </td>
                      <td className="salary">
                        <IndianRupee size={14} />
                        {Number(employee.salary).toLocaleString("en-IN")}
                      </td>
                      <td>
                        <div className="actions">
                          <button className="icon-button" type="button" onClick={() => startEdit(employee)} aria-label="Edit employee" title="Edit employee">
                            <Edit3 size={17} />
                          </button>
                          <button className="icon-button danger" type="button" onClick={() => removeEmployee(employee)} aria-label="Delete employee" title="Delete employee">
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="empty-row">No employees found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </main>
  );
}

function Field({ label, ...props }) {
  return (
    <label>
      {label}
      <input {...props} />
    </label>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <article className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </article>
  );
}

export default App;
