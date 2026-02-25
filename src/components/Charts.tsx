"use client";

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Filler,
    Tooltip,
    Legend,
} from "chart.js";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Filler,
    Tooltip,
    Legend
);

export const darkChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            display: false,
        },
        tooltip: {
            backgroundColor: "#1a1a25",
            titleColor: "#f0f0f5",
            bodyColor: "#8e8ea0",
            borderColor: "#1e1e2a",
            borderWidth: 1,
            cornerRadius: 8,
            padding: 10,
        },
    },
    scales: {
        x: {
            grid: { color: "rgba(30, 30, 42, 0.5)" },
            ticks: { color: "#5c5c6e", font: { size: 11 } },
        },
        y: {
            grid: { color: "rgba(30, 30, 42, 0.5)" },
            ticks: { color: "#5c5c6e", font: { size: 11 } },
        },
    },
};

export { Line, Bar, Doughnut } from "react-chartjs-2";
