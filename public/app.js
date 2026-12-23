
const chart = document.querySelector("#chart");
const tableBody = document.querySelector("#tableBody");
const metric = document.querySelector("#metric");
const status = document.querySelector("#status");
const sum = document.querySelector("#sum");
const max = document.querySelector("#max");
const metricHeader = document.querySelector("#metricHeader");

let rows = [];

const NS = "http://www.w3.org/2000/svg";

function svgElement(tag, attributes = {}, text = "") {
  const el = document.createElementNS(NS, tag);
  for (const [key, value] of Object.entries(attributes))
    el.setAttribute(key, String(value));
  if (text !== "") el.textContent = text;
  return el;
}

function renderTable(key) {
  tableBody.replaceChildren();
  for (const item of rows) {
    const tr = document.createElement("tr");
    const name = document.createElement("td");
    name.textContent = item.month;
    const value = document.createElement("td");
    value.textContent = item[key];
    tr.append(name, value);
    tableBody.append(tr);
  }
}

function drawChart(key) {
  chart.replaceChildren();
  const values = rows.map((item) => item[key]);
  const maxValue = Math.max(...values);
  const vb = chart.viewBox.baseVal;
  const width = vb.width || 600;
  const height = vb.height || 400;
  const gap = 10;
  const barWidth = (width - gap * (rows.length + 1)) / rows.length;
  const baseline = height - 20;                
  const scale = (height - 40) / maxValue; 

  rows.forEach((item, i) => {
    const barHeight = item[key] * scale;
    const x = gap + i * (barWidth + gap);

    const rect = svgElement("rect", {
      x,
      y: baseline - barHeight,
      width: barWidth,
      height: barHeight,
      fill: "steelblue",
    });

    const valueLabel = svgElement(
      "text",
      { x: x + barWidth / 2, y: baseline - barHeight - 5, "text-anchor": "middle" },
      item[key]
    );

    const monthLabel = svgElement(
      "text",
      { x: x + barWidth / 2, y: height - 5, "text-anchor": "middle" },
      item.month
    );

    chart.append(rect, valueLabel, monthLabel);
  });
}

function updateDashboard() {
  const key = metric.value;
  drawChart(key);
  renderTable(key);
  const values = rows.map((item) => item[key]);
  const total = values.reduce((acc, value) => acc + value, 0);
  const maxValue = Math.max(...values);
  sum.textContent = "Сумма: " + total;
  max.textContent = "Максимум: " + maxValue;
  metricHeader.textContent =
    "Показатель: " + (metric.selectedOptions[0]?.textContent ?? key);
}

async function loadMetrics() {
  status.textContent = "Получаем показатели…";
  status.classList.remove("error");
  try {
    const response = await fetch("/api/metrics");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    rows = data.items;
    status.textContent = "Данные за " + data.period + " год загружены.";
    updateDashboard();
  } catch (error) {
    status.textContent = "Ошибка: " + error.message;
    status.classList.add("error");
  }
}
metric.addEventListener("change", updateDashboard);
const reload = document.querySelector("#reload");
reload?.addEventListener("click", loadMetrics);

loadMetrics();
