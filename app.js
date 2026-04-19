/* ============================
   ROYALTYBANK MAIN DATA OBJECT
   ============================ */

let RB = JSON.parse(localStorage.getItem("RB")) || {
  bank: {
    usd: 0,
    ngn: 0,
    transactions: []
  },
  locations: [],
  expenses: []
};

function saveRB() {
  localStorage.setItem("RB", JSON.stringify(RB));
}

/* ============================
   TAB SWITCHING
   ============================ */

document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));

    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

/* ============================
   ROYALTIES CALCULATOR
   ============================ */

let lastPersonalRoyalty = 0;

document.getElementById("calcRoyalties").addEventListener("click", () => {
  const sp = +document.getElementById("r_sp").value;
  const am = +document.getElementById("r_am").value;
  const yt = +document.getElementById("r_yt").value;
  const ytm = +document.getElementById("r_ytm").value;
  const pd = +document.getElementById("r_pd").value;
  const amk = +document.getElementById("r_amk").value;
  const az = +document.getElementById("r_az").value;
  const sc = +document.getElementById("r_sc").value;

  const rate = +document.getElementById("r_rate").value;

  const personalP = +document.getElementById("r_personal").value;
  const labelP = +document.getElementById("r_label").value;
  const taxP = +document.getElementById("r_tax").value;
  const featureP = +document.getElementById("r_feature").value;

  const totalStreams = sp + am + yt + ytm + pd + amk + az + sc;
  const gross = totalStreams * rate;

  const personal = gross * (personalP / 100);
  const label = gross * (labelP / 100);
  const tax = gross * (taxP / 100);
  const feature = gross * (featureP / 100);

  lastPersonalRoyalty = personal;

  document.getElementById("royaltiesResult").innerHTML = `
    <p><strong>Total Streams:</strong> ${totalStreams.toLocaleString()}</p>
    <p><strong>Gross:</strong> $${gross.toFixed(2)}</p>
    <p><strong>Personal:</strong> $${personal.toFixed(2)}</p>
    <p><strong>Label:</strong> $${label.toFixed(2)}</p>
    <p><strong>Tax:</strong> $${tax.toFixed(2)}</p>
    <p><strong>Feature:</strong> $${feature.toFixed(2)}</p>
  `;
});

/* ============================
   DEPOSIT PERSONAL ROYALTIES
   ============================ */

document.getElementById("depositPersonalToBank").addEventListener("click", () => {
  if (lastPersonalRoyalty <= 0) return;

  RB.bank.usd += lastPersonalRoyalty;

  RB.bank.transactions.push({
    type: "Royalty Deposit",
    amount: lastPersonalRoyalty,
    currency: "USD",
    date: new Date().toLocaleString()
  });

  saveRB();
  updateBankUI();
});

/* ============================
   BANK SYSTEM
   ============================ */

function updateBankUI() {
  document.getElementById("usdBalance").textContent = "$" + RB.bank.usd.toFixed(2);
  document.getElementById("ngnBalance").textContent = "₦" + RB.bank.ngn.toFixed(2);

  const list = document.getElementById("transactionsList");
  list.innerHTML = "";

  RB.bank.transactions.slice().reverse().forEach(t => {
    const div = document.createElement("div");
    div.textContent = `${t.date} — ${t.type}: ${t.currency} ${t.amount.toLocaleString()}`;
    list.appendChild(div);
  });
}

updateBankUI();

/* BANK ACTIONS */

document.getElementById("addUSD").addEventListener("click", () => {
  const amt = +document.getElementById("bankAmount").value;
  if (amt <= 0) return;

  RB.bank.usd += amt;

  RB.bank.transactions.push({
    type: "Add USD",
    amount: amt,
    currency: "USD",
    date: new Date().toLocaleString()
  });

  saveRB();
  updateBankUI();
});

document.getElementById("addNGN").addEventListener("click", () => {
  const amt = +document.getElementById("bankAmount").value;
  if (amt <= 0) return;

  RB.bank.ngn += amt;

  RB.bank.transactions.push({
    type: "Add NGN",
    amount: amt,
    currency: "NGN",
    date: new Date().toLocaleString()
  });

  saveRB();
  updateBankUI();
});

document.getElementById("withdrawUSD").addEventListener("click", () => {
  const amt = +document.getElementById("bankAmount").value;
  if (amt <= 0 || amt > RB.bank.usd) return;

  RB.bank.usd -= amt;

  RB.bank.transactions.push({
    type: "Withdraw USD",
    amount: amt,
    currency: "USD",
    date: new Date().toLocaleString()
  });

  saveRB();
  updateBankUI();
});

document.getElementById("withdrawNGN").addEventListener("click", () => {
  const amt = +document.getElementById("bankAmount").value;
  if (amt <= 0 || amt > RB.bank.ngn) return;

  RB.bank.ngn -= amt;

  RB.bank.transactions.push({
    type: "Withdraw NGN",
    amount: amt,
    currency: "NGN",
    date: new Date().toLocaleString()
  });

  saveRB();
  updateBankUI();
});

/* TRANSFERS */

document.getElementById("transferToNGN").addEventListener("click", () => {
  const amt = +document.getElementById("bankAmount").value;
  const fx = +document.getElementById("bankFX").value;

  if (amt <= 0 || amt > RB.bank.usd) return;

  RB.bank.usd -= amt;
  RB.bank.ngn += amt * fx;

  RB.bank.transactions.push({
    type: "USD → NGN",
    amount: amt,
    currency: "USD",
    date: new Date().toLocaleString()
  });

  saveRB();
  updateBankUI();
});

document.getElementById("transferToUSD").addEventListener("click", () => {
  const amt = +document.getElementById("bankAmount").value;
  const fx = +document.getElementById("bankFX").value;

  if (amt <= 0 || amt > RB.bank.ngn) return;

  RB.bank.ngn -= amt;
  RB.bank.usd += amt / fx;

  RB.bank.transactions.push({
    type: "NGN → USD",
    amount: amt,
    currency: "NGN",
    date: new Date().toLocaleString()
  });

  saveRB();
  updateBankUI();
});

/* ============================
   LOCATIONS SYSTEM
   ============================ */

function updateLocationDropdowns() {
  const loc1 = document.getElementById("expenseLocation");
  const loc2 = document.getElementById("filterLocation");

  loc1.innerHTML = "";
  loc2.innerHTML = "";

  RB.locations.forEach(loc => {
    const opt1 = document.createElement("option");
    opt1.value = loc;
    opt1.textContent = loc;

    const opt2 = document.createElement("option");
    opt2.value = loc;
    opt2.textContent = loc;

    loc1.appendChild(opt1);
    loc2.appendChild(opt2);
  });
}

document.getElementById("addLocation").addEventListener("click", () => {
  const name = document.getElementById("locationName").value.trim();
  if (!name) return;

  RB.locations.push(name);
  saveRB();
  updateLocationDropdowns();
  renderLocations();
});

function renderLocations() {
  const list = document.getElementById("locationsList");
  list.innerHTML = "";

  RB.locations.forEach(loc => {
    const div = document.createElement("div");
    div.textContent = loc;
    list.appendChild(div);
  });
}

updateLocationDropdowns();
renderLocations();

/* ============================
   EXPENSES SYSTEM
   ============================ */

document.getElementById("addExpense").addEventListener("click", () => {
  const loc = document.getElementById("expenseLocation").value;
  const item = document.getElementById("expenseItem").value.trim();
  const amt = +document.getElementById("expenseAmount").value;
  const acc = document.getElementById("expenseAccount").value;

  if (!loc || !item || amt <= 0) return;

  if (acc === "usd" && amt > RB.bank.usd) return;
  if (acc === "ngn" && amt > RB.bank.ngn) return;

  if (acc === "usd") RB.bank.usd -= amt;
  else RB.bank.ngn -= amt;

  RB.expenses.push({
    location: loc,
    item,
    amount: amt,
    account: acc.toUpperCase(),
    date: new Date().toLocaleString()
  });

  RB.bank.transactions.push({
    type: "Expense",
    amount: amt,
    currency: acc.toUpperCase(),
    date: new Date().toLocaleString()
  });

  saveRB();
  updateBankUI();
  renderExpenses();
});

function renderExpenses() {
  const filter = document.getElementById("filterLocation").value;
  const list = document.getElementById("expensesList");

  list.innerHTML = "";

  RB.expenses
    .filter(e => !filter || e.location === filter)
    .forEach(e => {
      const div = document.createElement("div");
      div.textContent = `${e.date} — ${e.location}: ${e.item} — ${e.account} ${e.amount}`;
      list.appendChild(div);
    });
}

document.getElementById("filterLocation").addEventListener("change", renderExpenses);

renderExpenses();
