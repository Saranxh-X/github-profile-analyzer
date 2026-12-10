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
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (username) {
      fetchLanguages();
    }
  }, [username]);

  const chartData = Object.entries(languages).map(
    ([language, bytes]) => ({
      name: language,
      value: bytes,
    })
  );

  if (loading) return <p>Loading language statistics...</p>;
  if (error) return <p>{error}</p>;

  return (
    <section className="language-section" id="languages">
      <div className="section-heading">
        <p className="section-tag">CODE BREAKDOWN</p>
        <h2>Language Distribution</h2>
        <p>Discover the technologies behind your repositories.</p>
      </div>

      <div className="language-card">
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={120}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(1)}%`
                }
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip
                formatter={(value) => `${value.toLocaleString()} bytes`}
              />

              <Legend />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <p>No programming language data available.</p>
        )}
      </div>
    </section>
  );
}

export default LanguageChart;