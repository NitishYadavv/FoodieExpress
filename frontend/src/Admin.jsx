
import { useEffect, useState } from "react";

const API = "http://localhost:5050/api/orders";

export default function Admin() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");

  async function loadOrders() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API);
      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Unable to load orders");
      }

      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message || "Could not connect to the backend");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function updateStatus(orderId, status) {
    setUpdating(orderId);

    try {
      const response = await fetch(
        `${API}/${orderId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Status update failed");
      }

      await loadOrders();
    } catch (err) {
      alert(err.message || "Could not update order");
    } finally {
      setUpdating("");
    }
  }

  const money = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const statuses = [
    "Pending",
    "Preparing",
    "Delivered",
    "Cancelled",
  ];

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.heading}>🍔 FoodieExpress Admin</h1>
          <p style={styles.subtitle}>
            Manage customer orders and delivery status
          </p>
        </div>

        <button onClick={loadOrders} style={styles.button}>
          ↻ Refresh Orders
        </button>
      </header>

      <div style={styles.summary}>
        <div style={styles.stat}>
          <span>Total Orders</span>
          <strong>{orders.length}</strong>
        </div>

        <div style={styles.stat}>
          <span>Pending</span>
          <strong>
            {orders.filter((o) => o.status === "Pending").length}
          </strong>
        </div>

        <div style={styles.stat}>
          <span>Preparing</span>
          <strong>
            {orders.filter((o) => o.status === "Preparing").length}
          </strong>
        </div>

        <div style={styles.stat}>
          <span>Delivered</span>
          <strong>
            {orders.filter((o) => o.status === "Delivered").length}
          </strong>
        </div>
      </div>

      <h2 style={styles.sectionTitle}>Customer Orders</h2>

      {loading && <p>Loading orders...</p>}

      {error && (
        <div style={styles.error}>
          {error}
          <button onClick={loadOrders} style={styles.button}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <p>No orders yet. Place an order from the customer website.</p>
      )}

      <div style={styles.grid}>
        {orders.map((order) => (
          <article key={order._id} style={styles.card}>
            <div style={styles.cardHeader}>
              <div>
                <h3 style={styles.customer}>
                  {order.customerName}
                </h3>
                <small>Order ID: {order._id}</small>
              </div>

              <strong style={styles.amount}>
                {money(order.totalAmount)}
              </strong>
            </div>

            <p>
              <b>Phone:</b> {order.customerPhone}
            </p>

            <p>
              <b>Address:</b> {order.customerAddress || "Not provided"}
            </p>

            <div style={styles.items}>
              <b>Items ordered</b>

              {(order.items || []).map((item, index) => (
                <div key={item._id || index} style={styles.item}>
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span>
                    {money(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <p>
              <b>Placed:</b>{" "}
              {order.createdAt
                ? new Date(order.createdAt).toLocaleString()
                : "N/A"}
            </p>

            <div style={styles.statusRow}>
              <label htmlFor={`status-${order._id}`}>
                Order status
              </label>

              <select
                id={`status-${order._id}`}
                value={order.status}
                disabled={updating === order._id}
                onChange={(event) =>
                  updateStatus(order._id, event.target.value)
                }
                style={styles.select}
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            {updating === order._id && (
              <small>Updating status...</small>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    padding: "32px",
    background: "#f5f7fb",
    color: "#202938",
    fontFamily: "Arial, sans-serif",
    boxSizing: "border-box",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "16px",
    marginBottom: "28px",
  },
  heading: { margin: 0, fontSize: "28px" },
  subtitle: { color: "#64748b" },
  button: {
    background: "#e85d24",
    color: "white",
    border: 0,
    padding: "12px 18px",
    borderRadius: "8px",
    cursor: "pointer",
  },
  summary: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "16px",
    marginBottom: "32px",
  },
  stat: {
    background: "white",
    padding: "22px",
    borderRadius: "12px",
    boxShadow: "0 2px 10px #0000000a",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  sectionTitle: { marginBottom: "18px" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "20px",
  },
  card: {
    background: "white",
    padding: "22px",
    borderRadius: "12px",
    boxShadow: "0 2px 12px #0000000a",
    overflowWrap: "anywhere",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    alignItems: "flex-start",
  },
  customer: { marginTop: 0, marginBottom: "8px" },
  amount: { color: "#e85d24", fontSize: "20px" },
  items: {
    background: "#f8fafc",
    padding: "12px",
    borderRadius: "8px",
    margin: "16px 0",
  },
  item: {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    marginTop: "10px",
  },
  statusRow: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    marginTop: "16px",
  },
  select: {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    background: "white",
  },
  error: { color: "#b91c1c", marginBottom: "20px" },
};
