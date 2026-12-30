import { useState, useEffect } from "react";
import axios from "axios";
import { Plus, Search, Pencil, Trash2, Users } from "lucide-react";
import "./Customers.css";

const API  = "https://technotes-opoo.onrender.com/api/customers";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: ""
  });

  const fetchCustomers = async () => {
    try {
      const response = await axios.get(API);
      setCustomers(response.data);
    } catch (error) {
      console.error("Error fetching customers:", error);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await axios.put(`${API}/${editingId}`, form);
        alert("Customer updated successfully!");
      } else {
        await axios.post(API, form);
        alert("Customer added successfully!");
      }

      setForm({
        name: "",
        phone: "",
        email: "",
        address: ""
      });

      setEditingId(null);
      setShowForm(false);
      fetchCustomers();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to save customer.");
    }
  };

  const handleEdit = (customer) => {
    setForm({
      name: customer.name || "",
      phone: customer.phone || "",
      email: customer.email || "",
      address: customer.address || ""
    });

    setEditingId(customer._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) {
      return;
    }

    try {
      await axios.delete(`${API}/${id}`);
      alert("Customer deleted successfully!");
      fetchCustomers();
    } catch (error) {
      alert("Failed to delete customer.");
    }
  };

  const filteredCustomers = customers.filter((customer) =>
    `${customer.name} ${customer.phone} ${customer.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="customers-page">
      <div className="customers-heading">
        <div>
          <h1>Customers Management</h1>
          <p>Manage all your repair shop customers.</p>
        </div>

        <button
          onClick={() => {
            setForm({
              name: "",
              phone: "",
              email: "",
              address: ""
            });
            setEditingId(null);
            setShowForm(!showForm);
          }}
        >
          <Plus size={18} />
          Add Customer
        </button>
      </div>

      {showForm && (
        <form className="customer-form" onSubmit={handleSubmit}>
          <h2>{editingId ? "Edit Customer" : "Add New Customer"}</h2>

          <label>Customer Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter customer name"
            required
          />

          <label>Phone Number</label>
          <input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="Enter phone number"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter email address"
          />

          <label>Address</label>
          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder="Enter customer address"
          />

          <div className="customer-form-buttons">
            <button type="submit">
              {editingId ? "Update Customer" : "Save Customer"}
            </button>

            <button
              type="button"
              className="cancel-btn"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="customer-search">
        <Search size={20} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customers..."
        />
      </div>

      <div className="customer-list">
        <h2>Customer List ({filteredCustomers.length})</h2>

        {filteredCustomers.length === 0 ? (
          <div className="customer-empty">
            <Users size={45} />
            <h3>No customers found</h3>
            <p>Add a customer to get started.</p>
          </div>
        ) : (
          <div className="customer-grid">
            {filteredCustomers.map((customer) => (
              <div className="customer-card" key={customer._id}>
                <h3>{customer.name}</h3>
                <p>Phone: {customer.phone}</p>
                <p>Email: {customer.email || "Not provided"}</p>
                <p>Address: {customer.address || "Not provided"}</p>

                <div className="customer-actions">
                  <button onClick={() => handleEdit(customer)}>
                    <Pencil size={16} /> Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(customer._id)}
                  >
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Customers;
