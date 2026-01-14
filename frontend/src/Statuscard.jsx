function StatusCards() {
  return (
    <div className="card-grid">
      <div className="card pending">
        <h3>Pending</h3>
        <p>0 Files</p>
      </div>

      <div className="card processing">
        <h3>Processing</h3>
        <p>0 Files</p>
      </div>

      <div className="card completed">
        <h3>Completed</h3>
        <p>0 Files</p>
      </div>
    </div>
  );
}

export default StatusCards;
