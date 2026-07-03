import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const AnalyticsChart = ({ dataPoints = [], title = "Analytics" }) => {
  const data = {
    labels: dataPoints.map((item) => item.label),
    datasets: [
      {
        label: title,
        data: dataPoints.map((item) => item.value),
        backgroundColor: ["#0f766e", "#c2410c", "#f59e0b", "#1d4ed8", "#7c3aed"],
        borderRadius: 12,
      },
    ],
  };

  return (
    <div className="glass-card rounded-[24px] p-5">
      <h3 className="title-font text-xl font-semibold">{title}</h3>
      <div className="mt-6 h-[260px]">
        <Bar
          data={data}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
          }}
        />
      </div>
    </div>
  );
};

export default AnalyticsChart;
