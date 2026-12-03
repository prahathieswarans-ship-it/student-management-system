import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const TOKEN_KEY = "campusdesk_token";
const USER_KEY = "campusdesk_user";

function readStoredUser() {
    try {
        const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
        return user && typeof user === "object" && typeof user.role === "string" ? user : null;
    } catch {
        localStorage.removeItem(USER_KEY);
        return null;
    }
}

async function apiRequest(path, { token, ...options } = {}) {
    const headers = {
        "Content-Type": "application/json",
        ...options.headers
    };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(path, { ...options, headers });
    let result;
    try {
        result = await response.json();
    } catch {
        throw new Error("The server returned an invalid response.");
    }

    if (!response.ok) {
        const error = new Error(result.message || "Something went wrong. Please try again.");
        error.status = response.status;
        throw error;
    }

    return result;
}

function initials(name = "") {
    return name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase() || "?";
}

function Toast({ toast }) {
    if (!toast) return null;

    return (
        <div className={`toast is-visible${toast.isError ? " is-error" : ""}`} role="status" aria-live="polite">
            {toast.message}
        </div>
    );
}

function AuthView({ onAuthenticate, onToast }) {
    const [mode, setMode] = useState("login");
    const [busy, setBusy] = useState(false);
    const isRegister = mode === "register";

    async function handleSubmit(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const values = Object.fromEntries(new FormData(form).entries());
        setBusy(true);

        try {
            await onAuthenticate(values, mode);
            form.reset();
        } catch (error) {
            onToast(error.message, true);
        } finally {
            setBusy(false);
        }
    }

    return (
        <main id="auth-view" className="auth-layout">
            <section className="auth-aside">
                <a className="brand brand-light" href="/" aria-label="CampusDesk home">
                    <span className="brand-mark">C</span>
                    <span>Campus<span className="brand-accent">Desk</span></span>
                </a>
                <div className="aside-copy">
                    <span className="eyebrow">STUDENT MANAGEMENT, SIMPLIFIED</span>
                    <h1>Make room for<br />better learning.</h1>
                    <p>One calm, clear place to keep your student records organized and up to date.</p>
                </div>
                <div className="aside-footer"><span className="aside-dot" /> A better view of your campus</div>
            </section>

            <section className="auth-main">
                <div className="auth-card">
                    <div className="auth-mobile-brand brand">
                        <span className="brand-mark">C</span>
                        <span>Campus<span className="brand-accent">Desk</span></span>
                    </div>
                    <div className="auth-heading">
                        <span className="eyebrow">YOUR CAMPUS, IN FOCUS</span>
                        <h2>{isRegister ? "Create your account" : "Welcome back"}</h2>
                        <p>{isRegister
                            ? "Join your workspace to manage the student directory."
                            : "Sign in to manage your student directory."}</p>
                    </div>
                    <div className="auth-tabs" role="tablist" aria-label="Account action">
                        <button
                            className={`auth-tab${!isRegister ? " is-active" : ""}`}
                            type="button"
                            role="tab"
                            aria-selected={!isRegister}
                            onClick={() => setMode("login")}
                        >
                            Sign in
                        </button>
                        <button
                            className={`auth-tab${isRegister ? " is-active" : ""}`}
                            type="button"
                            role="tab"
                            aria-selected={isRegister}
                            onClick={() => setMode("register")}
                        >
                            Create account
                        </button>
                    </div>
                    <form onSubmit={handleSubmit}>
                        {isRegister && (
                            <label className="field">
                                <span>Full name</span>
                                <input name="name" type="text" autoComplete="name" maxLength="100" placeholder="Your name" required />
                            </label>
                        )}
                        <label className="field">
                            <span>Email address</span>
                            <input name="email" type="email" autoComplete="email" required placeholder="you@school.edu" />
                        </label>
                        <label className="field">
                            <span>Password</span>
                            <input
                                name="password"
                                type="password"
                                autoComplete={isRegister ? "new-password" : "current-password"}
                                minLength="8"
                                maxLength="72"
                                required
                                placeholder="At least 8 characters"
                            />
                        </label>
                        <button className="button button-primary button-full" type="submit" disabled={busy}>
                            <span>{busy ? "Please wait..." : isRegister ? "Create account" : "Sign in"}</span>
                            {!busy && <span aria-hidden="true">→</span>}
                        </button>
                    </form>
                    <p className="auth-note">Your student records are available only to signed-in users.</p>
                </div>
            </section>
        </main>
    );
}

function StudentTable({ students, isAdmin, onEdit, onDelete }) {
    return (
        <table>
            <thead>
                <tr>
                    <th>STUDENT</th>
                    <th>STUDENT ID</th>
                    <th>DEPARTMENT</th>
                    <th>AGE</th>
                    <th><span className="sr-only">Actions</span></th>
                </tr>
            </thead>
            <tbody id="student-rows">
                {students.map((student) => (
                    <tr key={student.studentId}>
                        <td>
                            <div className="student-name">
                                <span className="student-avatar">{initials(student.name)}</span>
                                {student.name}
                            </div>
                        </td>
                        <td><span className="student-id">{student.studentId}</span></td>
                        <td><span className="department-pill">{student.department}</span></td>
                        <td>{student.age}</td>
                        <td>
                            <div className="row-actions">
                                <button
                                    className="row-action"
                                    type="button"
                                    aria-label={`Edit ${student.name}`}
                                    onClick={() => onEdit(student)}
                                >
                                    Edit
                                </button>
                                {isAdmin && (
                                    <button
                                        className="row-action delete"
                                        type="button"
                                        aria-label={`Delete ${student.name}`}
                                        onClick={() => onDelete(student)}
                                    >
                                        Delete
                                    </button>
                                )}
                            </div>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

function Dashboard({
    user,
    students,
    loading,
    onAdd,
    onEdit,
    onDelete,
    onSignOut
}) {
    const [query, setQuery] = useState("");
    const [department, setDepartment] = useState("");
    const searchRef = useRef(null);
    const departments = useMemo(
        () => [...new Set(students.map((student) => student.department).filter(Boolean))]
            .sort((a, b) => a.localeCompare(b)),
        [students]
    );
    const filteredStudents = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();
        return students.filter((student) => {
            const matchesDepartment = !department || student.department === department;
            const matchesQuery = !normalizedQuery || [student.name, student.studentId, student.department]
                .some((value) => String(value).toLowerCase().includes(normalizedQuery));
            return matchesDepartment && matchesQuery;
        });
    }, [department, query, students]);

    useEffect(() => {
        function handleShortcut(event) {
            if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName)) {
                event.preventDefault();
                searchRef.current?.focus();
            }
        }

        window.addEventListener("keydown", handleShortcut);
        return () => window.removeEventListener("keydown", handleShortcut);
    }, []);

    const hasFilters = Boolean(query || department);
    const displayName = user.name || user.email || "User";

    return (
        <main id="app-view" className="app-shell">
            <aside className="sidebar">
                <a className="brand" href="/" aria-label="CampusDesk dashboard">
                    <span className="brand-mark">C</span>
                    <span>Campus<span className="brand-accent">Desk</span></span>
                </a>
                <div className="side-label">WORKSPACE</div>
                <a className="side-link is-current" href="#directory">
                    <span className="side-icon">▦</span> Student directory
                </a>
                <div className="sidebar-bottom">
                    <div className="help-card">
                        <span className="help-icon">✳</span>
                        <strong>Keep it organized</strong>
                        <p>Search by name or filter your directory by department.</p>
                    </div>
                    <div className="profile">
                        <div className="avatar">{initials(displayName)}</div>
                        <div className="profile-copy">
                            <strong>{displayName}</strong>
                            <span>{user.role || "student"}</span>
                        </div>
                        <button
                            className="icon-button logout-button"
                            type="button"
                            aria-label="Sign out"
                            title="Sign out"
                            onClick={onSignOut}
                        >
                            ↗
                        </button>
                    </div>
                </div>
            </aside>

            <section className="main-panel" id="directory">
                <header className="topbar">
                    <div className="breadcrumb">
                        <span>Workspace</span><span className="breadcrumb-slash">/</span><strong>Student directory</strong>
                    </div>
                    <div className="topbar-status"><span className="status-dot" /> Directory</div>
                </header>
                <div className="content">
                    <div className="page-heading">
                        <div>
                            <span className="eyebrow">OVERVIEW</span>
                            <h1>Student directory</h1>
                            <p>Keep track of every student, all in one place.</p>
                        </div>
                        <button className="button button-primary" type="button" onClick={() => onAdd()}>
                            <span className="plus">+</span> Add student
                        </button>
                    </div>

                    <section className="summary-card" aria-label="Directory summary">
                        <div className="summary-icon">♙</div>
                        <div className="summary-copy">
                            <span>Students in directory</span><strong>{students.length}</strong>
                        </div>
                        <div className="summary-divider" />
                        <div className="summary-copy summary-departments">
                            <span>Departments represented</span><strong>{departments.length}</strong>
                        </div>
                        <span className="summary-decoration" aria-hidden="true">✳</span>
                    </section>

                    <section className="directory-card">
                        <div className="directory-heading">
                            <div>
                                <h2>All students</h2>
                                <p>{students.length ? "Browse and manage your records" : "Your directory is ready for its first record"}</p>
                            </div>
                            <label className="search-box">
                                <span className="search-icon" aria-hidden="true">⌕</span>
                                <input
                                    ref={searchRef}
                                    type="search"
                                    placeholder="Search students..."
                                    aria-label="Search students"
                                    value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                                />
                                <kbd>/</kbd>
                            </label>
                        </div>
                        <div className="filter-row">
                            <label className="select-wrap">
                                <span className="filter-icon">☷</span>
                                <select
                                    aria-label="Filter by department"
                                    value={department}
                                    onChange={(event) => setDepartment(event.target.value)}
                                >
                                    <option value="">All departments</option>
                                    {departments.map((item) => <option key={item} value={item}>{item}</option>)}
                                </select>
                            </label>
                            <button
                                className="text-button"
                                type="button"
                                onClick={() => {
                                    setQuery("");
                                    setDepartment("");
                                }}
                            >
                                Clear filters
                            </button>
                        </div>
                        <div className="table-wrap">
                            {loading ? (
                                <div className="loading-state"><span className="spinner" /> Loading your directory...</div>
                            ) : filteredStudents.length ? (
                                <StudentTable
                                    students={filteredStudents}
                                    isAdmin={user.role === "admin"}
                                    onEdit={onEdit}
                                    onDelete={onDelete}
                                />
                            ) : (
                                <div className="empty-state">
                                    <div className="empty-icon">⌕</div>
                                    <strong>{hasFilters ? "No matching students" : "No students yet"}</strong>
                                    <p>{hasFilters
                                        ? "Try another name, ID, or department filter."
                                        : "Add a student to start building your directory."}</p>
                                    {!hasFilters && (
                                        <button className="button button-secondary" type="button" onClick={() => onAdd()}>
                                            Add your first student
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                        <div className="table-footer">
                            <span>Showing {filteredStudents.length} of {students.length} students</span>
                            <span className="footer-note"><span className="status-dot" /> Up to date</span>
                        </div>
                    </section>
                    <footer className="page-footer">
                        <span>© {new Date().getFullYear()} CampusDesk</span>
                        <span>Made for the people behind every student record.</span>
                    </footer>
                </div>
            </section>
        </main>
    );
}

function StudentDialog({ student, onClose, onSave, onError }) {
    const [form, setForm] = useState({
        studentId: student?.studentId || "",
        name: student?.name || "",
        age: student?.age?.toString() || "",
        department: student?.department || ""
    });
    const [busy, setBusy] = useState(false);
    const nameRef = useRef(null);
    const isEditing = Boolean(student);

    useEffect(() => {
        nameRef.current?.focus();
    }, []);

    function updateField(event) {
        setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setBusy(true);
        try {
            await onSave({
                ...form,
                studentId: student?.studentId || form.studentId,
                age: Number(form.age)
            }, student?.studentId || null);
        } catch (error) {
            onError(error);
        } finally {
            setBusy(false);
        }
    }

    return (
        <div
            className="dialog-backdrop"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !busy) onClose();
            }}
        >
            <section className="student-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
                <div className="dialog-heading">
                    <div>
                        <span className="eyebrow">STUDENT RECORD</span>
                        <h2 id="dialog-title">{isEditing ? "Edit student" : "Add a student"}</h2>
                        <p>{isEditing ? "Update this student's information." : "Enter the details to add a student to the directory."}</p>
                    </div>
                    <button className="icon-button close-button" type="button" aria-label="Close dialog" onClick={onClose} disabled={busy}>×</button>
                </div>
                <form onSubmit={handleSubmit}>
                    <label className="field">
                        <span>Student name</span>
                        <input
                            ref={nameRef}
                            name="name"
                            value={form.name}
                            onChange={updateField}
                            required
                            maxLength="100"
                            placeholder="e.g. Alex Morgan"
                        />
                    </label>
                    <div className="field-grid">
                        <label className="field">
                            <span>Student ID</span>
                            <input
                                name="studentId"
                                value={form.studentId}
                                onChange={updateField}
                                disabled={isEditing}
                                required
                                maxLength="40"
                                placeholder="e.g. STU-1042"
                            />
                        </label>
                        <label className="field">
                            <span>Age</span>
                            <input
                                name="age"
                                type="number"
                                value={form.age}
                                onChange={updateField}
                                min="1"
                                max="120"
                                step="1"
                                required
                                placeholder="e.g. 19"
                            />
                        </label>
                    </div>
                    <label className="field">
                        <span>Department</span>
                        <input
                            name="department"
                            value={form.department}
                            onChange={updateField}
                            required
                            maxLength="100"
                            placeholder="e.g. Computer Science"
                        />
                    </label>
                    <div className="dialog-actions">
                        <button className="button button-secondary" type="button" onClick={onClose} disabled={busy}>Cancel</button>
                        <button className="button button-primary" type="submit" disabled={busy}>
                            {busy ? "Saving..." : isEditing ? "Save changes" : "Add student"}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
}

export default function App() {
    const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
    const [user, setUser] = useState(readStoredUser);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [dialog, setDialog] = useState({ open: false, student: null });
    const [toast, setToast] = useState(null);

    const notify = useCallback((message, isError = false) => {
        setToast({ message, isError });
    }, []);

    useEffect(() => {
        if (!toast) return undefined;
        const timer = window.setTimeout(() => setToast(null), 3200);
        return () => window.clearTimeout(timer);
    }, [toast]);

    const signOut = useCallback((showMessage = true) => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setToken(null);
        setUser(null);
        setStudents([]);
        setDialog({ open: false, student: null });
        if (showMessage) notify("You have signed out.");
    }, [notify]);

    const handleRequestError = useCallback((error) => {
        if (error.status === 401) signOut(false);
        notify(error.message, true);
    }, [notify, signOut]);

    const refreshStudents = useCallback(async () => {
        if (!token) return false;
        setLoading(true);
        try {
            const result = await apiRequest("/api/students", { token });
            setStudents(Array.isArray(result.data) ? result.data : []);
            return true;
        } catch (error) {
            handleRequestError(error);
            return false;
        } finally {
            setLoading(false);
        }
    }, [handleRequestError, token]);

    useEffect(() => {
        if (token && user) {
            void refreshStudents();
        } else {
            setStudents([]);
            setLoading(false);
            if (token) signOut(false);
        }
    }, [refreshStudents, signOut, token, user]);

    async function authenticate(values, mode) {
        if (mode === "register") {
            await apiRequest("/api/auth/register", {
                method: "POST",
                body: JSON.stringify({
                    name: values.name,
                    email: values.email,
                    password: values.password
                })
            });
        }

        const result = await apiRequest("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({ email: values.email, password: values.password })
        });
        localStorage.setItem(TOKEN_KEY, result.token);
        localStorage.setItem(USER_KEY, JSON.stringify(result.user));
        setToken(result.token);
        setUser(result.user);
        notify(mode === "register" ? "Account created. Welcome to CampusDesk!" : "Welcome back!");
    }

    async function saveStudent(values, editingId) {
        const method = editingId ? "PUT" : "POST";
        const path = editingId
            ? `/api/students/${encodeURIComponent(editingId)}`
            : "/api/students";
        await apiRequest(path, {
            token,
            method,
            body: JSON.stringify(values)
        });
        setDialog({ open: false, student: null });
        if (await refreshStudents()) {
            notify(editingId ? "Student record updated." : "Student added to the directory.");
        }
    }

    async function deleteStudent(student) {
        if (!window.confirm(`Delete ${student.name}'s record? This cannot be undone.`)) return;
        try {
            await apiRequest(`/api/students/${encodeURIComponent(student.studentId)}`, {
                token,
                method: "DELETE"
            });
            if (await refreshStudents()) notify("Student record deleted.");
        } catch (error) {
            handleRequestError(error);
        }
    }

    useEffect(() => {
        if (!dialog.open) return undefined;
        function closeOnEscape(event) {
            if (event.key === "Escape") setDialog({ open: false, student: null });
        }
        window.addEventListener("keydown", closeOnEscape);
        return () => window.removeEventListener("keydown", closeOnEscape);
    }, [dialog.open]);

    return (
        <>
            <Toast toast={toast} />
            {token && user ? (
                <Dashboard
                    user={user}
                    students={students}
                    loading={loading}
                    onAdd={() => setDialog({ open: true, student: null })}
                    onEdit={(student) => setDialog({ open: true, student })}
                    onDelete={deleteStudent}
                    onSignOut={() => signOut()}
                />
            ) : (
                <AuthView onAuthenticate={authenticate} onToast={notify} />
            )}
            {dialog.open && (
                <StudentDialog
                    key={dialog.student?.studentId || "new-student"}
                    student={dialog.student}
                    onClose={() => setDialog({ open: false, student: null })}
                    onSave={saveStudent}
                    onError={handleRequestError}
                />
            )}
        </>
    );
}
