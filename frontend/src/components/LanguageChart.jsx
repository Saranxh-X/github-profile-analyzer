import { useEffect, useState } from "react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import { getUserLanguages } from "../services/githubApi";

const COLORS = [
  "#A3D9A5",
  "#73B8A0",
  "#75A9C8",
  "#C6B7E8",
  "#E6C98D",
  "#D99B9B",
  "#9BA99D",
  "#82C4C9",
  "#B5A0D5",
  "#D9B5A0",
];

function LanguageChart({ username }) {
  const [languages, setLanguages] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getUserLanguages(username);
        setLanguages(data);
      } catch (err) {
        setError(err.message || "Failed to fetch languages");
      } finally {
        setLoading(false);
      }
    };

    if (username) {
      fetchLanguages();
    }
  }, [username]);

  // Convert language object into chart data
  const chartData = Object.entries(languages).map(([language, bytes]) => ({
    name: language,
    value: bytes,
  }));

  // Calculate total bytes
  const totalBytes = chartData.reduce((total, item) => total + item.value, 0);

  // Calculate percentage
  const percentageData = chartData.map((item) => ({
    ...item,
    percentage: totalBytes
      ? ((item.value / totalBytes) * 100).toFixed(1)
      : "0.0",
  }));

  if (loading) {
    return <p>Loading language statistics...</p>;
  }

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  return (
    <section className="language-section" id="languages">
      <div className="section-heading">
        <p className="section-tag">CODE BREAKDOWN</p>

        <h2>Language Distribution</h2>

        <p>Discover the technologies behind your repositories.</p>
      </div>

      <div className="language-card">
        {percentageData.length > 0 ? (
          <ResponsiveContainer width="100%" height={420}>
            <PieChart>
              <Pie
                data={percentageData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                outerRadius={130}
                paddingAngle={0}
                stroke="none"
                strokeWidth={0}
                isAnimationActive={false}
              >
                {percentageData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                    stroke="none"
                    strokeWidth={0}
                  />
                ))}
              </Pie>

              {/* HOVER TOOLTIP */}
              <Tooltip
                formatter={(value, name, props) => [
                  `${props.payload.percentage}%`,
                  props.payload.name,
                ]}
                contentStyle={{
                  backgroundColor: "#151D17",
                  border: "1px solid #A3D9A5",
                  borderRadius: "10px",
                  padding: "10px 14px",
                  fontSize: "13px",
                }}
                labelStyle={{
                  display: "none",
                }}
              />

              {/* BOTTOM LEGEND */}
              <Legend
                verticalAlign="bottom"
                align="center"
                layout="horizontal"
                wrapperStyle={{
                  paddingTop: "20px",
                  fontSize: "13px",
                  color: "#9BA99D",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <p className="no-language-data">
            No programming language data available.
          </p>
        )}
      </div>
    </section>
  );
}

export default LanguageChart;
