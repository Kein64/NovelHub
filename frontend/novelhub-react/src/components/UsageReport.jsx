import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export default function UsageReport() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  const token = localStorage.getItem("token");

  const loadStats = async () => {
    setLoading(true);
    try {
      const url = `/api/usage/stats?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}`;
      
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setStats(data);
      } else {
        toast.error(data.error || "Failed to load usage stats");
      }
    } catch (err) {
      toast.error("Failed to load usage statistics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, [dateRange]);

  const downloadPDF = async () => {
    try {
      const url = `/api/usage/report?startDate=${dateRange.startDate}&endDate=${dateRange.endDate}&format=pdf`;
      
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `novel-usage-report-${dateRange.startDate}-to-${dateRange.endDate}.pdf`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        toast.success("PDF report downloaded successfully!");
      } else {
        const error = await res.json();
        toast.error(error.error || "Failed to download PDF");
      }
    } catch (err) {
      toast.error("Failed to download PDF report");
    }
  };

  

  const getActionChartData = () => {
    if (!stats?.usageByAction) return null;
    
    return {
      labels: stats.usageByAction.map(item => item._id.charAt(0).toUpperCase() + item._id.slice(1)),
      datasets: [
        {
          label: 'Usage Count',
          data: stats.usageByAction.map(item => item.count),
          backgroundColor: [
            '#38b6ff',
            '#ff6b6b',
            '#4ecdc4',
            '#45b7d1',
            '#96ceb4',
            '#feca57'
          ],
          borderColor: [
            '#38b6ff',
            '#ff6b6b',
            '#4ecdc4',
            '#45b7d1',
            '#96ceb4',
            '#feca57'
          ],
          borderWidth: 2,
        },
      ],
    };
  };

  const getActionDoughnutData = () => {
    if (!stats?.usageByAction) return null;
    
    return {
      labels: stats.usageByAction.map(item => item._id.charAt(0).toUpperCase() + item._id.slice(1)),
      datasets: [
        {
          data: stats.usageByAction.map(item => item.count),
          backgroundColor: [
            '#38b6ff',
            '#ff6b6b',
            '#4ecdc4',
            '#45b7d1',
            '#96ceb4',
            '#feca57'
          ],
          borderColor: [
            '#ffffff',
            '#ffffff',
            '#ffffff',
            '#ffffff',
            '#ffffff',
            '#ffffff'
          ],
          borderWidth: 2,
        },
      ],
    };
  };

  

  if (loading) {
    return (
      <div className="card flex flex-col gap-4">
        <h2 className="text-xl font-semibold mb-2">📊 Usage Report</h2>
        <div className="text-center py-8">Loading usage statistics...</div>
      </div>
    );
  }

  return (
    <div className="card flex flex-col gap-4">
      <h2 className="text-xl font-semibold mb-2">📊 Usage Report</h2>
       <div className="flex flex-col sm:flex-row gap-4 mb-4 items-end">
         <div className="flex flex-col">
           <label className="text-sm font-medium mb-1">Start Date</label>
           <input
             type="date"
             value={dateRange.startDate}
             onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
             className="border border-[#38b6ff] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#38b6ff]"
           />
         </div>
         <div className="flex flex-col">
           <label className="text-sm font-medium mb-1">End Date</label>
           <input
             type="date"
             value={dateRange.endDate}
             onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
             className="border border-[#38b6ff] rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#38b6ff]"
           />
         </div>
       </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={downloadPDF}
          style={{ background: '#38b6ff', color: '#fff', borderRadius: '2rem', fontWeight: 600, padding: '0.5rem 1.5rem', border: 'none', boxShadow: '0 2px 8px #38b6ff22', fontSize: '1rem', cursor: 'pointer' }}
        >
          📄 Download PDF Report
        </button>
      </div>

      {stats && (
        <>
          <div className="bg-[#f8fbff] p-4 rounded-lg border border-[#38b6ff] mb-6">
            <h3 className="font-semibold mb-3">📈 Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-[#38b6ff]">{stats.totalUsage}</div>
                <div className="text-sm text-gray-600">Total Usage Events</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[#38b6ff]">{stats.topNovels?.length || 0}</div>
                <div className="text-sm text-gray-600">Novels Tracked</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[#38b6ff]">{stats.topUsers?.length || 0}</div>
                <div className="text-sm text-gray-600">Active Users</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div className="bg-white p-4 rounded-lg border border-[#38b6ff]">
              <h3 className="font-semibold mb-3">🎯 Usage by Action Type</h3>
              <div style={{ height: '250px' }}>
                {getActionChartData() && (
                  <Bar
                    data={getActionChartData()}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          display: false,
                        },
                        title: {
                          display: false,
                        },
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          ticks: {
                            stepSize: 1,
                          },
                        },
                        x: {
                          ticks: {
                            font: {
                              size: 12
                            }
                          }
                        }
                      },
                      layout: {
                        padding: {
                          left: 10,
                          right: 10
                        }
                      },
                      elements: {
                        bar: {
                          borderWidth: 1,
                          borderColor: '#ffffff',
                          borderRadius: 4,
                          borderSkipped: false,
                        }
                      },
                      barPercentage: 0.8,
                      categoryPercentage: 0.9,
                    }}
                  />
                )}
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border border-[#38b6ff]">
              <h3 className="font-semibold mb-3">📊 Action Distribution</h3>
              <div style={{ height: '250px' }}>
                {getActionDoughnutData() && (
                  <Doughnut
                    data={getActionDoughnutData()}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: {
                          position: 'bottom',
                          labels: {
                            boxWidth: 15,
                            padding: 15,
                            font: {
                              size: 12
                            },
                            usePointStyle: true,
                            pointStyle: 'circle'
                          }
                        },
                        tooltip: {
                          callbacks: {
                            label: function(context) {
                              const total = context.dataset.data.reduce((a, b) => a + b, 0);
                              const percentage = ((context.parsed / total) * 100).toFixed(1);
                              return `${context.label}: ${context.parsed} (${percentage}%)`;
                            }
                          }
                        }
                      },
                      elements: {
                        arc: {
                          borderWidth: 2,
                          borderColor: '#ffffff'
                        }
                      },
                      cutout: '60%',
                    }}
                  />
                )}
              </div>
            </div>
          </div>

        </>
      )}

      {!stats && !loading && (
        <div className="text-center py-8 text-gray-500">
          No usage data available for the selected date range.
        </div>
      )}
    </div>
  );
} 