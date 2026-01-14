import {
  Chart as ChartJS,
  LineElement,
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Line, Pie } from "react-chartjs-2";

ChartJS.register(
  LineElement,
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend
);

function DashboardGraphs({ pending, processing, completed }) {

  // LINE GRAPH DATA
  const lineData = {
    labels: ["9 AM", "12 PM", "3 PM", "6 PM", "9 PM", "12 AM"],
    datasets: [
      {
        label: "Completed",
        data: [2, 4, 6, 8, 10, completed],
        borderColor: "#22c55e",
        tension: 0.4,
      },
      {
        label: "Processing",
        data: [1, 2, 3, 4, 5, processing],
        borderColor: "#3b82f6",
        tension: 0.4,
      },
      {
        label: "Pending",
        data: [3, 3, 2, 2, 1, pending],
        borderColor: "#f59e0b",
        tension: 0.4,
      },
    ],
  };

  // PIE CHART DATA
  const pieData = {
    labels: ["Pending", "Processing", "Completed"],
    datasets: [
      {
        data: [pending, processing, completed],
        backgroundColor: ["#f59e0b", "#3b82f6", "#22c55e"],
      },
    ],
  };

  return (
    <div className="charts-grid">
      <div className="chart-box large">
        <h3>OCR Processing Trend</h3>
        <p>Last 24 Hours</p>
        <Line data={lineData} />
      </div>

    <div className="chart-box"> 
  <h3>OCR Status Distribution</h3>
  <p>Current Files</p>

  <div className="pie-wrapper">
    <Pie
      data={pieData}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "top",
          },
        },
      }}
    />
  </div>
</div>

    </div>
  );
}

export default DashboardGraphs;
