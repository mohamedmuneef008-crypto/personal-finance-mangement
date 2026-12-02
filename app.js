// Get saved transactions from this browser, or start with an empty list.
let transactions = JSON.parse(localStorage.getItem("financeTransactions") || "[]");

const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const list = document.getElementById("transaction-list");

function money(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR"
  }).format(value);
}

function saveTransactions() {
  localStorage.setItem("financeTransactions", JSON.stringify(transactions));
}

function render() {
  const income = transactions
    .filter(item => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions
    .filter(item => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  document.getElementById("income").textContent = money(income);
  document.getElementById("expenses").textContent = money(expenses);
  document.getElementById("balance").textContent = money(income - expenses);

  list.innerHTML = "";
  if (transactions.length === 0) {
    list.innerHTML = '<li class="empty">No transactions yet. Add your first one above.</li>';
    return;
  }

  [...transactions].reverse().forEach(item => {
    const li = document.createElement("li");
    const details = document.createElement("div");
    const name = document.createElement("strong");
    const date = document.createElement("small");
    const amount = document.createElement("span");

    name.textContent = item.description;
    date.textContent = new Date(item.createdAt).toLocaleDateString();
    amount.textContent = (item.type === "income" ? "+ " : "− ") + money(item.amount);
    amount.className = item.type === "income" ? "amount-income" : "amount-expense";

    details.append(name, date);
    li.append(details, amount);
    list.append(li);
  });
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);

  if (!description || !Number.isFinite(amount) || amount <= 0) {
    alert("Enter a description and an amount greater than zero.");
    return;
  }

  transactions.push({
    id: Date.now(),
    description,
    amount,
    type: typeInput.value,
    createdAt: new Date().toISOString()
  });

  saveTransactions();
  render();
  form.reset();
  descriptionInput.focus();
});

document.getElementById("clear-all").addEventListener("click", () => {
  if (transactions.length && confirm("Delete all transactions?")) {
    transactions = [];
    saveTransactions();
    render();
  }
});

render();
