const lootItems = [];

let currentPartySize = 0;

// These are refferences to important DOM elements
// this allow to pick them easily later
const partySizeInput = document.getElementById("party-size");
const lootNameInput = document.getElementById("loot-name");
const lootValueInput = document.getElementById("loot-value");
const addLootBtn = document.getElementById("add-loot-btn");
const splitLootBtn = document.getElementById("split-loot-btn");
const lootListEl = document.getElementById("loot-list");
const runningTotalEl = document.getElementById("running-total");
const finalTotalEl = document.getElementById("final-total");
const perMemberEl = document.getElementById("per-member");
const partyErrorEl = document.getElementById("party-error");
const partyConfirmEl = document.getElementById("party-confirm");
const lootErrorEl = document.getElementById("loot-error");
const splitErrorEl = document.getElementById("split-error");

function changePartySize() {
  partyErrorEl.textContent = "";
  partyConfirmEl.textContent = "";

  let partySize = parseInt(partySizeInput.value, 10);

  // Need to validate whether the input is valid
  if (partySizeInput.value === "" || isNaN(partySize)) {
    partyErrorEl.textContent = "Please enter the number of party members.";
    return;
  }

  if (partySize < 1) {
    partyErrorEl.textContent = "Party size must be at least 1.";
    return;
  }

  // continue only when input is valid 
  currentPartySize = partySize;
  partyConfirmEl.textContent = "Party size set to " + currentPartySize + " member" + (currentPartySize === 1 ? "!" : "s!");
}

function addLoot() {
  lootErrorEl.textContent = "";

  const value = parseFloat(lootValueInput.value);
  const name = lootNameInput.value.trim();

  // Validate loot before adding to an array
  if (name === "") {
    lootErrorEl.textContent = "Please enter a loot name.";
    return;
  }

  if (lootValueInput.value === "" || isNaN(value)) {
    lootErrorEl.textContent = "Please enter a valid loot value.";
    return;
  }

  if (value < 0) {
    lootErrorEl.textContent = "Loot value cannot be negative.";
    return;
  }

  // input is valid, can add to the arry
  lootItems.push({ name: name, value: value });

  // after input is added to array, form should be cleaned for the next input
  lootNameInput.value = "";
  lootValueInput.value = "";

  renderLoot();
}

function renderLoot() {
  lootListEl.innerHTML = "";

  if (lootItems.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.className = "empty-msg";
    emptyLi.textContent = "No loot added yet.";
    lootListEl.appendChild(emptyLi);
    runningTotalEl.textContent = "$0.00";
    return;
  }

  // Loop 1: calculate total
  let total = 0;
  for (let i = 0; i < lootItems.length; i++) {
    total += lootItems[i].value;
  }

  // Loop 2: render list items
  for (let j = 0; j < lootItems.length; j++) {
    const item = lootItems[j];

    const li = document.createElement("li");
    const nameSpan = document.createElement("span");
    const valueSpan = document.createElement("span");
    const removeBtn = document.createElement("button");

    nameSpan.className = "loot-name";
    nameSpan.textContent = item.name;

    valueSpan.className = "loot-value";
    valueSpan.textContent = `$${item.value.toFixed(2)}`;

    removeBtn.className = "remove-btn";
    removeBtn.textContent = "✕";
    removeBtn.setAttribute("aria-label", "Remove " + item.name);

    // Use IIFE to capture index for the click handler
    (function (index) {
      removeBtn.addEventListener("click", function () {
        removeLoot(index);
      });
    })(j);

    li.appendChild(nameSpan);
    li.appendChild(valueSpan);
    li.appendChild(removeBtn);
    lootListEl.appendChild(li);
  }

  runningTotalEl.textContent = `$${total.toFixed(2)}`;
}

// I decided to create a function of removing loot as it helps to validate some other scenarious faster
function removeLoot(index) {
  lootItems.splice(index, 1);
  renderLoot();

  // Recalculate split if results are already showing
  if (finalTotalEl.textContent !== "—") {
    splitLoot();
  }
}

function splitLoot() {
  splitErrorEl.textContent = "";
  finalTotalEl.textContent = "—";
  perMemberEl.textContent = "—";

  // do validaiton before calculatings
  if (currentPartySize < 1) {
    splitErrorEl.textContent = "Set a party size first using the Party Setup section.";
    return;
  }

  if (lootItems.length === 0) {
    splitErrorEl.textContent = "No loot to split! Add some loot first.";
    return;
  }

  // Loop 3: calculate total
  let total = 0;
  for (let i = 0; i < lootItems.length; i++) {
    total += lootItems[i].value;
  }

  const perMember = total / currentPartySize;

  // discplay results
  finalTotalEl.textContent = `$${total.toFixed(2)}`;
  perMemberEl.textContent = `$${perMember.toFixed(2)}`;
}

// Add Enter key support for inputs
// I found this very important for usability, especially on mobile where the "Enter" key is more prominent than a separate button.
lootValueInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addLoot();
  }
});

lootNameInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    lootValueInput.focus();
  }
});

partySizeInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    changePartySize();
  }
});
