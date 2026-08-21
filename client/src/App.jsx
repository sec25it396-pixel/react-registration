
import { useState } from "react";
import "./App.css";

const initialFormData = {
  studentName: "",
  studentId: "",
  email: "",
  phone: "",
  dob: "",
  gender: "",
  department: "",
  course: "",
  year: "",
  password: "",
  confirmPassword: "",
};

function App() {
  const [formData, setFormData] = useState(initialFormData);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
    setMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (formData.password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Registration failed.");
      }

      setMessage(result.message);
      setFormData(initialFormData);
    } catch (error) {
      setMessage(error.message || "Unable to connect to the backend.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page">
      <section className="registration-card">
        <header className="form-header">
          <div className="logo">SR</div>
          <h1>Student Registration</h1>
          <p>Register your student details</p>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <Field label="Student Name" name="studentName" value={formData.studentName} onChange={handleChange} />
            <Field label="Student ID" name="studentId" value={formData.studentId} onChange={handleChange} />
            <Field label="Email Address" name="email" type="email" value={formData.email} onChange={handleChange} />
            <Field label="Phone Number" name="phone" type="tel" value={formData.phone} onChange={handleChange} />
            <Field label="Date of Birth" name="dob" type="date" value={formData.dob} onChange={handleChange} />
            <SelectField label="Gender" name="gender" value={formData.gender} onChange={handleChange} options={["Male", "Female", "Other"]} />
            <SelectField label="Department" name="department" value={formData.department} onChange={handleChange} options={["Computer Science", "Information Technology", "Electronics", "Mechanical", "Civil", "Commerce", "Business Administration"]} />
            <SelectField label="Course" name="course" value={formData.course} onChange={handleChange} options={["B.Sc", "BCA", "B.Tech", "BE", "B.Com", "BBA", "MCA", "MBA"]} />
            <SelectField label="Year of Study" name="year" value={formData.year} onChange={handleChange} options={["1st Year", "2nd Year", "3rd Year", "4th Year"]} />
            <Field label="Password" name="password" type="password" value={formData.password} onChange={handleChange} />
            <Field label="Confirm Password" name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} />
          </div>

          <label className="terms">
            <input type="checkbox" required />
            <span>I agree to the Terms &amp; Conditions</span>
          </label>

          {message && <div className={`message ${message.includes("successful") ? "success" : "error"}`}>{message}</div>}

          <button type="submit" className="register-btn" disabled={isSubmitting}>
            {isSubmitting ? "Registering..." : "Register Student"}
          </button>
        </form>
      </section>

      <button className="profile-button" type="button" aria-label="Open profile" title="Profile">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5.5 20c.7-3.2 3-5 6.5-5s5.8 1.8 6.5 5" />
        </svg>
      </button>
    </main>
  );
}

function Field({ label, name, type = "text", value, onChange }) {
  return (
    <div className="form-group">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} value={value} onChange={onChange} required />
    </div>
  );
}

function SelectField({ label, name, value, onChange, options }) {
  return (
    <div className="form-group">
      <label htmlFor={name}>{label}</label>
      <select id={name} name={name} value={value} onChange={onChange} required>
        <option value="">Select {label.toLowerCase()}</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </div>
  );
}

export default App;