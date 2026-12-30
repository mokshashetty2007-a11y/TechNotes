import { useState, useEffect } from "react";
import {
  Wrench,
  LayoutDashboard,
  ClipboardList,
  Users,
  Settings,
  Plus,
  Search,
  X,
  Trash2,
  Pencil
} from "lucide-react";
import axios from "axios";
import Login from "./Login";
import Customers from "./Customers";
import SettingsPage from "./Settings";
import "./App.css";

const API_URL = "https://technotes-opoo.onrender.com/api";
const TICKET_API = `${API_URL}/tickets`;
const CUSTOMER_API = `${API_URL}/customers`;

function App() {
  const [token, setToken] = useState(
    () => localStorage.getItem("token")
  );

  const [tickets, setTickets] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [activePage, setActivePage] = useState("Dashboard");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    customerName: "",
    phone: "",
    device: "",
    issue: ""
  });

  // Login
  const handleLogin = (data) => {
    localStorage.setItem("token", data.token);

    setToken(data.token);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");

    delete axios.defaults.headers.common.Authorization;

    setToken(null);
    setTickets([]);
    setCustomers([]);
    setActivePage("Dashboard");
    setLoading(false);
  };

  // Fetch repair tickets
  const fetchTickets = async () => {
    try {
      const response = await axios.get(TICKET_API);
      setTickets(response.data);
    } catch (error) {
      console.error("Error fetching tickets:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch customers
  const fetchCustomers = async () => {
    try {
      const response = await axios.get(CUSTOMER_API);
      setCustomers(response.data);
    } catch (error) {
      console.error("Error fetching customers:", error);
    }
  };

  // Load data after login
  useEffect(() => {
    if (!token) {
      delete axios.defaults.headers.common.Authorization;
      setLoading(false);
      return;
    }

    axios.defaults.headers.common.Authorization = `Bearer ${token}`;

    setLoading(true);
    fetchTickets();
    fetchCustomers();
  }, [token]);

  // Dashboard statistics
  const pendingTickets = tickets.filter(
    (ticket) => ticket.status === "Pending"
  );

  const completedTickets = tickets.filter(
    (ticket) => ticket.status === "Completed"
  );

  // Handle form changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      customerName: "",
      phone: "",
      device: "",
      issue: ""
    });

    setEditingId(null);
    setShowForm(false);
  };

  // Add new ticket
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(TICKET_API, formData);

      setTickets((prev) => [response.data, ...prev]);

      resetForm();
      alert("Repair ticket added successfully!");
    } catch (error) {
      console.error("Error adding ticket:", error);

      alert(
        error.response?.data?.message ||
        "Failed to add repair ticket."
      );
    }
  };

  // Open edit form
  const handleEdit = (ticket) => {
    setFormData({
      customerName: ticket.customerName,
      phone: ticket.phone,
      device: ticket.device,
      issue: ticket.issue
    });

    setEditingId(ticket._id);
    setShowForm(true);
  };

  // Update ticket
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.put(
        `${TICKET_API}/${editingId}`,
        formData
      );

      setTickets((prev) =>
        prev.map((ticket) =>
          ticket._id === editingId ? response.data : ticket
        )
      );

      resetForm();
      alert("Ticket updated successfully!");
    } catch (error) {
      console.error("Error updating ticket:", error);

      alert(
        error.response?.data?.message ||
        "Failed to update ticket."
      );
    }
  };

  // Update ticket status
  const handleStatusChange = async (id, newStatus) => {
    try {
      const response = await axios.put(
        `${TICKET_API}/${id}`,
        { status: newStatus }
      );

      setTickets((prev) =>
        prev.map((ticket) =>
          ticket._id === id ? response.data : ticket
        )
      );
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Could not update ticket status.");
    }
  };

  // Delete ticket
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this ticket?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      await axios.delete(`${TICKET_API}/${id}`);

      setTickets((prev) =>
        prev.filter((ticket) => ticket._id !== id)
      );

      alert("Ticket deleted successfully!");
    } catch (error) {
      console.error("Error deleting ticket:", error);
      alert("Could not delete ticket.");
    }
  };

  // Search tickets
  const filteredTickets = tickets.filter((ticket) => {
    const search = searchTerm.toLowerCase();

    return (
      (ticket.customerName || "").toLowerCase().includes(search) ||
      (ticket.device || "").toLowerCase().includes(search) ||
      (ticket.phone || "").includes(search)
    );
  });

  // Show login page
  if (!token) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2>
          <Wrench /> TechNotes
        </h2>

        <nav>
          <a
            className={activePage === "Dashboard" ? "active" : ""}
            onClick={() => setActivePage("Dashboard")}
          >
            <LayoutDashboard /> Dashboard
          </a>

          <a
            className={activePage === "Repair Tickets" ? "active" : ""}
            onClick={() => setActivePage("Repair Tickets")}
          >
            <ClipboardList /> Repair Tickets
          </a>

          <a
            className={activePage === "Customers" ? "active" : ""}
            onClick={() => setActivePage("Customers")}
          >
            <Users /> Customers
          </a>

          <a
            className={activePage === "Settings" ? "active" : ""}
            onClick={() => setActivePage("Settings")}
          >
            <Settings /> Settings
          </a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main">

        {/* Topbar */}
        <header className="topbar">
          <h2>
            {activePage === "Customers"
              ? "Customers"
              : activePage === "Settings"
              ? "Settings"
              : activePage === "Repair Tickets"
              ? "Repair Tickets"
              : "Dashboard"}
          </h2>

          <div className="topbar-actions">
            <span>Admin Panel</span>
            <button onClick={handleLogout}>Logout</button>
          </div>
        </header>

        {/* Customers Page */}
        {activePage === "Customers" ? (
          <Customers />
        ) : activePage === "Settings" ? (

          /* Settings Page */
          <SettingsPage />

        ) : (

          /* Dashboard and Repair Tickets */
          <>
            <section className="welcome">
              <h1>Welcome to TechNotes!</h1>
              <p>Manage your repair shop efficiently.</p>
            </section>

            {/* Statistics */}
            <section className="stats">

              <div className="card">
                <h3>Total Repairs</h3>
                <h1>{tickets.length}</h1>
              </div>

              <div className="card">
                <h3>Pending Repairs</h3>
                <h1>{pendingTickets.length}</h1>
              </div>

              <div className="card">
                <h3>Completed Repairs</h3>
                <h1>{completedTickets.length}</h1>
              </div>

              <div className="card">
                <h3>Total Customers</h3>
                <h1>{customers.length}</h1>
              </div>

            </section>

            {/* Repair Tickets */}
            <section className="repair-section">

              <div className="section-heading">
                <h2>Recent Repair Tickets</h2>

                <button
                  onClick={() => {
                    resetForm();
                    setShowForm(true);
                  }}
                >
                  <Plus size={18} /> New Ticket
                </button>
              </div>

              {/* Add and Edit Form */}
              {showForm && (
                <div className="card ticket-form">

                  <div className="section-heading">
                    <h2>
                      {editingId
                        ? "Edit Repair Ticket"
                        : "Add New Repair Ticket"}
                    </h2>

                    <button
                      type="button"
                      onClick={resetForm}
                    >
                      <X size={18} /> Close
                    </button>
                  </div>

                  <form
                    onSubmit={
                      editingId ? handleUpdate : handleSubmit
                    }
                  >
                    <label>Customer Name</label>
                    <input
                      type="text"
                      name="customerName"
                      placeholder="Enter customer name"
                      value={formData.customerName}
                      onChange={handleChange}
                      required
                    />

                    <label>Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Enter phone number"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />

                    <label>Device Name</label>
                    <input
                      type="text"
                      name="device"
                      placeholder="Example: Laptop, Mobile"
                      value={formData.device}
                      onChange={handleChange}
                      required
                    />

                    <label>Repair Issue</label>
                    <textarea
                      name="issue"
                      placeholder="Describe the repair issue"
                      value={formData.issue}
                      onChange={handleChange}
                      required
                    />

                    <button type="submit">
                      {editingId
                        ? "Update Ticket"
                        : "Save Repair Ticket"}
                    </button>
                  </form>
                </div>
              )}

              {/* Search */}
              <div className="search">
                <Search size={18} />

                <input
                  placeholder="Search repair tickets..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Ticket List */}
              {loading ? (
                <div className="empty">
                  <p>Loading repair tickets...</p>
                </div>
              ) : filteredTickets.length === 0 ? (
                <div className="empty">
                  <ClipboardList size={45} />
                  <h3>No repair tickets found</h3>
                  <p>Add a ticket or try another search.</p>
                </div>
              ) : (
                <div className="ticket-list">

                  {filteredTickets.map((ticket) => (
                    <div className="card" key={ticket._id}>

                      <h3>{ticket.customerName}</h3>

                      <p>Phone: {ticket.phone}</p>
                      <p>Device: {ticket.device}</p>
                      <p>Issue: {ticket.issue}</p>

                      <label>Repair Status</label>

                      <select
                        value={ticket.status || "Pending"}
                        onChange={(e) =>
                          handleStatusChange(
                            ticket._id,
                            e.target.value
                          )
                        }
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>

                      <div className="ticket-actions">

                        <button
                          onClick={() => handleEdit(ticket)}
                        >
                          <Pencil size={16} /> Edit
                        </button>

                        <button
                          onClick={() => handleDelete(ticket._id)}
                        >
                          <Trash2 size={16} /> Delete
                        </button>

                      </div>
                    </div>
                  ))}

                </div>
              )}
            </section>

            {/* Recent Customers */}
            <section className="repair-section">

              <div className="section-heading">
                <h2>Recent Customers</h2>
              </div>

              {customers.length === 0 ? (
                <div className="empty">
                  <Users size={45} />
                  <h3>No customers found</h3>
                  <p>Add a customer to get started.</p>
                </div>
              ) : (
                <div className="ticket-list">

                  {customers.map((customer) => (
                    <div className="card" key={customer._id}>
                      <h3>{customer.name}</h3>
                      <p>Phone: {customer.phone}</p>
                      <p>
                        Email: {customer.email || "Not provided"}
                      </p>
                      <p>
                        Address: {customer.address || "Not provided"}
                      </p>
                    </div>
                  ))}

                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;