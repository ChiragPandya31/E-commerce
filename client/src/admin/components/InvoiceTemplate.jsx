export default function InvoiceTemplate({ order }) {
  return (
    
    <div id="invoice" className="invoice">
      <div className="header">
        <h1>My Digi-Shop</h1>
        <h2>INVOICE</h2>
      </div>

      <div className="meta">
        <p><strong>Order ID:</strong> {order._id}</p>
        <p><strong>Date:</strong> {new Date(order.createdAt).toLocaleDateString()}</p>
      </div>

      <div className="bill-to">
        <h3>Bill To</h3>
        <p>{order.shippingAddress.name}</p>
        <p>{order.shippingAddress.email}</p>
        <p>{order.shippingAddress.address}</p>
        <p>{order.shippingAddress.city} - {order.shippingAddress.zip}</p>
      </div>

      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Price</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((i) => (
            <tr key={i.product}>
              <td>{i.name}</td>
              <td>{i.quantity}</td>
              <td>₹{i.price}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="total">
        <strong>Total Amount: ₹{order.totalAmount}</strong>
      </div>

      <p className="payment">Payment Method: Online (Simulated)</p>
    </div>
  );
}
