// Elements
const form = document.getElementById("transaction-form");
const list = document.getElementById("transaction-list");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");
const balanceEl = document.getElementById("balance");
const roleSelect = document.getElementById("role");
const searchInput = document.getElementById("search");
const filterType = document.getElementById("filter-type");
const typeSelect = document.getElementById("type");
const categorySelect = document.getElementById("category");
const darkBtn = document.getElementById("darkToggle");
// Sidebar
const sidebarItems = document.querySelectorAll(".sidebar ul li");
// Categories
const categories = {
    income: ["Salary", "Bonus", "Freelance"],
    expense: ["Food", "Travel", "Shopping", "Bills"]
};
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let role = "admin";
//CATEGORY
typeSelect.addEventListener("change", updateCategoryOptions);
function updateCategoryOptions() {
    const selectedType = typeSelect.value;
    categorySelect.innerHTML = "";
    categories[selectedType].forEach(function (cat) {
        const option = document.createElement("option");
        option.value = cat;
        option.textContent = cat;
        categorySelect.appendChild(option);
    });
}
//role
roleSelect.addEventListener("change", function () {
    role = roleSelect.value;
    updateUI();
});
//darkmode
darkBtn.addEventListener("click", function () {
    document.body.classList.toggle("dark");
});
//add
form.addEventListener("submit", function (e) {
    e.preventDefault();
    const desc = document.getElementById("desc").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const type = typeSelect.value;
    const category = categorySelect.value;
    const date = document.getElementById("date").value;
    if (desc === "" || amount <= 0) {
        alert("Enter valid data");
        return;
    }
    const transaction = {
        id: Date.now(),
        desc: desc,
        amount: amount,
        type: type,
        category: category,
        date: date
    };
    transactions.push(transaction);
    saveData();
    updateUI();
    form.reset();
    updateCategoryOptions();
});
//delete
function deleteTransaction(id) {
    transactions = transactions.filter(function (t) {
        return t.id !== id;
    });
    saveData();
    updateUI();
}
//save
function saveData() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}
function updateUI() {
    list.innerHTML = "";
    let income = 0;
    let expense = 0;
    let filtered = transactions.filter(function (t) {
        let searchMatch = t.desc.toLowerCase().includes(searchInput.value.toLowerCase());
        let typeMatch = filterType.value === "all" || t.type === filterType.value;
        return searchMatch && typeMatch;
    });
    if (filtered.length === 0) {
        list.innerHTML = "<p>No transactions found</p>";
    }
    filtered.forEach(function (t) {
        const div = document.createElement("div");
        div.classList.add("transaction", t.type);
        div.innerHTML = `
            <span>${t.desc} (${t.category}) - ${t.date}</span>
            <span>
                ₹${t.amount}
                ${role === "admin" ? `<button onclick="deleteTransaction(${t.id})">❌</button>` : ""}
            </span>
        `;
        list.appendChild(div);
        if (t.type === "income") income += t.amount;
        else expense += t.amount;
    });
    const balance = income - expense;
    incomeEl.textContent = "₹" + income;
    expenseEl.textContent = "₹" + expense;
    balanceEl.textContent = "₹" + balance;
    updateInsights(filtered);
    updateCharts(income, expense, filtered);
}
// Insights
function updateInsights(data) {
    let categoryTotals = {};
    let monthlyTotals = {};
    data.forEach(function (t) {
        if (t.type === "expense") {
            if (!categoryTotals[t.category]) {
                categoryTotals[t.category] = 0;
            }
            categoryTotals[t.category] += t.amount;
        }
        let month = t.date.slice(0, 7);
        if (!monthlyTotals[month]) {
            monthlyTotals[month] = 0;
        }
        monthlyTotals[month] += (t.type === "income" ? t.amount : -t.amount);
    });
    let topCategory = "-";
    let max = 0;
    for (let cat in categoryTotals) {
        if (categoryTotals[cat] > max) {
            max = categoryTotals[cat];
            topCategory = cat;
        }
    }
    let months = Object.keys(monthlyTotals).sort();
    let monthlyText = "Not enough data";
    if (months.length >= 2) {
        let last = monthlyTotals[months[months.length - 1]];
        let prev = monthlyTotals[months[months.length - 2]];
        if (last > prev) {
            monthlyText = "Spending improved this month";
        } else {
            monthlyText = "Spending increased this month";
        }
    }
    document.getElementById("top-category").textContent =
        "Top Category: " + topCategory;
    document.getElementById("monthly").textContent =
        "Monthly Insight: " + monthlyText;
}
//chart
let doughnutChart;
let lineChart;
function updateCharts(income, expense, data) {
    const ctx1 = document.getElementById("chart");
    const ctx2 = document.getElementById("lineChart");
    if (doughnutChart) doughnutChart.destroy();
    if (lineChart) lineChart.destroy();
    doughnutChart = new Chart(ctx1, {
        type: "doughnut",
        data: {
            labels: ["Income", "Expense"],
            datasets: [{
                data: [income, expense],
                backgroundColor: ["#22c55e", "#ef4444"]
            }]
        }
    });
    //line
    const labels = data.map(t => t.date);
    const values = data.map(t => t.type === "income" ? t.amount : -t.amount);
    lineChart = new Chart(ctx2, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "Balance Trend",
                data: values
            }]
        }
    });
}
//export
function exportJSON() {
    const blob = new Blob(
        [JSON.stringify(transactions, null, 2)],
        { type: "application/json" }
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "transactions.json";
    a.click();
}
function exportCSV() {
    let csv = "Description,Amount,Type,Category,Date\n";
    transactions.forEach(function (t) {
        csv += `${t.desc},${t.amount},${t.type},${t.category},${t.date}\n`;
    });
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "transactions.csv";
    a.click();
}
searchInput.addEventListener("input", updateUI);
filterType.addEventListener("change", updateUI);

function showSection(section) {
    document.getElementById("dashboard-section").style.display = "none";
    document.getElementById("transactions-section").style.display = "none";
    document.getElementById("insights-section").style.display = "none";
    document.getElementById(section + "-section").style.display = "block";
    sidebarItems.forEach(function (item) {
        item.classList.remove("active");
    });
    event.target.classList.add("active");
}
//init
updateCategoryOptions();
updateUI();
showSection("dashboard");