
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  UserPlus,
  FileJson,
  FileSpreadsheet,
  Search,
  GraduationCap,
  TrendingUp,
  BookOpen,
  Menu,
  RefreshCw,
  Pencil,
  Trash2,
  LogOut
} from "lucide-react";

import { supabase } from "./supabase";
import "./App.css";

function App() {
  const [students, setStudents] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [editingStudent, setEditingStudent] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const [formData, setFormData] = useState({
    register_no: "",
    full_name: "",
    email: "",
    phone: "",
    date_of_birth: "",
    gender: "",
    department: "",
    year: "",
    semester: "",
    cgpa: "",
    city: "",
    admission_date: ""
  });

  // Fetch student records from Supabase
  const fetchStudents = async () => {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("students")
      .select("*")
      .order("student_id", { ascending: true });

    if (error) {
      setError(error.message);
      setStudents([]);
    } else {
      setStudents(data || []);
    }

    setLoading(false);
  };

  // Logout
  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Unable to logout: " + error.message);
      setLoggingOut(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      register_no: "",
      full_name: "",
      email: "",
      phone: "",
      date_of_birth: "",
      gender: "",
      department: "",
      year: "",
      semester: "",
      cgpa: "",
      city: "",
      admission_date: ""
    });

    setEditingStudent(null);
    setFormError("");
  };

  // Open Add Student form
  const openAddForm = () => {
    resetForm();
    setShowAddForm(true);
    setSidebarOpen(false);
  };

  // Sidebar navigation
  const handleNavigation = (e, section) => {
    e.preventDefault();
    setSidebarOpen(false);

    if (section === "add-student") {
      openAddForm();
      return;
    }

    document.getElementById(section)?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };

  // Export JSON
  const handleExportJSON = () => {
    const jsonData = JSON.stringify(students, null, 2);

    const blob = new Blob([jsonData], {
      type: "application/json"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "student_records.json";
    link.click();

    URL.revokeObjectURL(url);
  };

  // Export CSV
  const handleExportCSV = () => {
    if (students.length === 0) {
      alert("No student records to export.");
      return;
    }

    const headers = Object.keys(students[0]);

    const csvRows = [
      headers.join(","),
      ...students.map((student) =>
        headers.map((header) =>
          `"${String(student[header] ?? "").replace(/"/g, '""')}"`
        ).join(",")
      )
    ];

    const blob = new Blob([csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "student_records.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // Fetch records when dashboard opens
  useEffect(() => {
    fetchStudents();
  }, []);

  // Search functionality
  const filteredStudents = students.filter((student) => {
    const searchText = search.toLowerCase();

    return (
      student.full_name?.toLowerCase().includes(searchText) ||
      student.register_no?.toLowerCase().includes(searchText) ||
      student.email?.toLowerCase().includes(searchText) ||
      student.department?.toLowerCase().includes(searchText)
    );
  });

  // Dashboard statistics
  const totalStudents = students.length;

  const departments = new Set(
    students.map((student) => student.department)
  ).size;

  const averageCGPA =
    totalStudents > 0
      ? (
          students.reduce(
            (sum, student) => sum + Number(student.cgpa),
            0
          ) / totalStudents
        ).toFixed(2)
      : "0.00";

  const academicYears = new Set(
    students.map((student) => student.year)
  ).size;

  // Add student
  const handleAddStudent = async (e) => {
    e.preventDefault();
    setFormError("");

    const cgpa = Number(formData.cgpa);
    const year = Number(formData.year);
    const semester = Number(formData.semester);

    if (cgpa < 0 || cgpa > 10) {
      setFormError("CGPA must be between 0 and 10.");
      return;
    }

    if (!Number.isInteger(year) || year < 1 || year > 4) {
      setFormError("Year must be between 1 and 4.");
      return;
    }

    if (!Number.isInteger(semester) || semester < 1) {
      setFormError("Enter a valid semester.");
      return;
    }

    setSaving(true);

    const { error } = await supabase
      .from("students")
      .insert([{
        ...formData,
        year,
        semester,
        cgpa
      }]);

    setSaving(false);

    if (error) {
      setFormError(error.message);
      return;
    }

    resetForm();
    setShowAddForm(false);

    await fetchStudents();
  };

  // Edit student
  const handleEditStudent = (student) => {
    setEditingStudent(student);

    setFormData({
      register_no: student.register_no || "",
      full_name: student.full_name || "",
      email: student.email || "",
      phone: student.phone || "",
      date_of_birth: student.date_of_birth || "",
      gender: student.gender || "",
      department: student.department || "",
      year: String(student.year ?? ""),
      semester: String(student.semester ?? ""),
      cgpa: String(student.cgpa ?? ""),
      city: student.city || "",
      admission_date: student.admission_date || ""
    });

    setFormError("");
    setShowAddForm(true);
  };

  // Update student
  const handleUpdateStudent = async (e) => {
    e.preventDefault();
    setFormError("");

    const cgpa = Number(formData.cgpa);
    const year = Number(formData.year);
    const semester = Number(formData.semester);

    if (cgpa < 0 || cgpa > 10) {
      setFormError("CGPA must be between 0 and 10.");
      return;
    }

    if (!Number.isInteger(year) || year < 1 || year > 4) {
      setFormError("Year must be between 1 and 4.");
      return;
    }

    if (!Number.isInteger(semester) || semester < 1) {
      setFormError("Enter a valid semester.");
      return;
    }

    setSaving(true);

    const { error } = await supabase
      .from("students")
      .update({
        ...formData,
        year,
        semester,
        cgpa
      })
      .eq("student_id", editingStudent.student_id);

    setSaving(false);

    if (error) {
      setFormError(error.message);
      return;
    }

    resetForm();
    setShowAddForm(false);

    await fetchStudents();
  };

  // Delete student
  const handleDeleteStudent = async (student) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${student.full_name}?`
    );

    if (!confirmDelete) return;

    const { error } = await supabase
      .from("students")
      .delete()
      .eq("student_id", student.student_id);

    if (error) {
      alert(error.message);
      return;
    }

    await fetchStudents();
  };

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

        <h2>
          <GraduationCap /> StudentVault
        </h2>

        <p className="menu-title">MENU</p>

        <nav>
          <a
            href="#dashboard"
            className="active"
            onClick={(e) => handleNavigation(e, "dashboard")}
          >
            <LayoutDashboard /> Dashboard
          </a>

          <a
            href="#student-records"
            onClick={(e) => handleNavigation(e, "student-records")}
          >
            <Users /> Students
          </a>

          <a
            href="#add-student"
            onClick={(e) => handleNavigation(e, "add-student")}
          >
            <UserPlus /> Add Student
          </a>
        </nav>

        <p className="menu-title">DATA MANAGEMENT</p>

        <nav>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              handleExportJSON();
              setSidebarOpen(false);
            }}
          >
            <FileJson /> Export JSON
          </a>

          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              handleExportCSV();
              setSidebarOpen(false);
            }}
          >
            <FileSpreadsheet /> Export CSV
          </a>
        </nav>

        <div className="sidebar-bottom">
          <GraduationCap size={28} />
          <div>
            <strong>StudentVault</strong>
            <p>Student Management</p>
          </div>
        </div>

        {/* LOGOUT BUTTON */}
        <button
          className="logout-btn"
          onClick={handleLogout}
          disabled={loggingOut}
          type="button"
        >
          <LogOut size={18} />
          <span>{loggingOut ? "Logging out..." : "Logout"}</span>
        </button>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main" id="dashboard">

        <header>
          <div>
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
              aria-expanded={sidebarOpen}
              type="button"
            >
              <Menu size={24} />
            </button>

            <p className="welcome">WELCOME BACK</p>
            <h1>Dashboard</h1>

            <p className="subtitle">
              Manage your student records in one place.
            </p>
          </div>

          <button
            className="add-btn"
            onClick={openAddForm}
            type="button"
          >
            + Add Student
          </button>
        </header>

        {/* STATISTICS */}
        <section className="stats">

          <div className="stat-card">
            <Users />
            <p>Total Students</p>
            <h2>{totalStudents}</h2>
            <span>Registered students</span>
          </div>

          <div className="stat-card">
            <GraduationCap />
            <p>Departments</p>
            <h2>{departments}</h2>
            <span>Active departments</span>
          </div>

          <div className="stat-card">
            <TrendingUp />
            <p>Average CGPA</p>
            <h2>{averageCGPA}</h2>
            <span>Academic performance</span>
          </div>

          <div className="stat-card">
            <BookOpen />
            <p>Academic Years</p>
            <h2>{academicYears}</h2>
            <span>Years represented</span>
          </div>

        </section>

        {/* STUDENT RECORDS */}
        <section className="records" id="student-records">

          <div className="record-header">
            <div>
              <h2>Student Records</h2>
              <p>View and manage student information.</p>
            </div>

            <div className="search-box">
              <Search size={18} />

              <input
                placeholder="Search students..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* REFRESH BUTTON */}
          <div style={{
            display: "flex",
            justifyContent: "flex-end",
            marginTop: "15px"
          }}>
            <button
              onClick={fetchStudents}
              className="add-btn"
              disabled={loading}
              type="button"
            >
              <RefreshCw
                size={14}
                style={{
                  display: "inline",
                  marginRight: "6px",
                  verticalAlign: "middle"
                }}
              />
              Refresh Records
            </button>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="empty-state">
              <p>Loading student records...</p>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="empty-state">
              <h3>Unable to load student records</h3>
              <p>{error}</p>

              <button
                className="add-btn"
                onClick={fetchStudents}
                type="button"
              >
                Try Again
              </button>
            </div>
          )}

          {/* STUDENT TABLE */}
          {!loading && !error && (
            <div style={{
              overflowX: "auto",
              marginTop: "20px"
            }}>

              <table style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "12px",
                textAlign: "left"
              }}>

                <thead>
                  <tr style={{
                    background: "#f7f8fc",
                    color: "#64748b"
                  }}>
                    <th style={cellStyle}>Register No.</th>
                    <th style={cellStyle}>Student Name</th>
                    <th style={cellStyle}>Email</th>
                    <th style={cellStyle}>Department</th>
                    <th style={cellStyle}>Year</th>
                    <th style={cellStyle}>Semester</th>
                    <th style={cellStyle}>CGPA</th>
                    <th style={cellStyle}>City</th>
                    <th style={cellStyle}>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.student_id}>

                      <td style={cellStyle}>
                        {student.register_no}
                      </td>

                      <td style={cellStyle}>
                        <strong>{student.full_name}</strong>
                      </td>

                      <td style={cellStyle}>
                        {student.email}
                      </td>

                      <td style={cellStyle}>
                        {student.department}
                      </td>

                      <td style={cellStyle}>
                        {student.year}
                      </td>

                      <td style={cellStyle}>
                        {student.semester}
                      </td>

                      <td style={cellStyle}>
                        <strong>
                          {Number(student.cgpa).toFixed(2)}
                        </strong>
                      </td>

                      <td style={cellStyle}>
                        {student.city}
                      </td>

                      <td style={cellStyle}>
                        <button
                          className="edit-btn"
                          onClick={() => handleEditStudent(student)}
                          title="Edit Student"
                          type="button"
                        >
                          <Pencil size={15} /> Edit
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => handleDeleteStudent(student)}
                          title="Delete Student"
                          type="button"
                        >
                          <Trash2 size={15} /> Delete
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

              {filteredStudents.length === 0 && (
                <div className="empty-state">
                  <Users size={32} />
                  <h3>No students found</h3>

                  <p>
                    {students.length === 0
                      ? "Your database currently has no student records."
                      : "Try searching with a different name or register number."}
                  </p>
                </div>
              )}

            </div>
          )}

        </section>

        {/* ADD / EDIT STUDENT MODAL */}
        {showAddForm && (
          <div className="modal-overlay">
            <div className="modal-content">

              <h2>
                {editingStudent ? "Edit Student" : "Add New Student"}
              </h2>

              <p>Enter the student's information.</p>

              <form
                onSubmit={
                  editingStudent
                    ? handleUpdateStudent
                    : handleAddStudent
                }
                className="student-form"
              >

                {Object.keys(formData).map((field) => (
                  <div className="form-group" key={field}>

                    <label>
                      {field.replaceAll("_", " ").toUpperCase()}
                    </label>

                    {field === "gender" ? (
                      <select
                        value={formData[field]}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            [field]: e.target.value
                          })
                        }
                        required
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    ) : (
                      <input
                        type={
                          field === "email"
                            ? "email"
                            : field === "date_of_birth" ||
                              field === "admission_date"
                            ? "date"
                            : field === "cgpa" ||
                              field === "year" ||
                              field === "semester"
                            ? "number"
                            : "text"
                        }
                        placeholder={`Enter ${field.replaceAll("_", " ")}`}
                        value={formData[field]}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            [field]: e.target.value
                          })
                        }
                        required
                      />
                    )}

                  </div>
                ))}

                {formError && (
                  <p className="form-error">{formError}</p>
                )}

                <div className="form-actions">

                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </button>

                  <button type="submit" disabled={saving}>
                    {saving
                      ? "Saving..."
                      : editingStudent
                      ? "Update Student"
                      : "Add Student"}
                  </button>

                </div>

              </form>

            </div>
          </div>
        )}

      </main>
    </div>
  );
}

const cellStyle = {
  padding: "15px 12px",
  borderBottom: "1px solid #eef0f4",
  whiteSpace: "nowrap"
};

export default App;
