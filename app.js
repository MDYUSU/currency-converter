const BASE_URL = "https://latest.currency-api.pages.dev/v1/currencies";

const dropdowns = document.querySelectorAll(".dropdown select");
const btn = document.querySelector("form button");
const fromCurr = document.querySelector(".from select");
const toCurr = document.querySelector(".to select");
const msg = document.querySelector(".msg");
const amountInput = document.querySelector(".amount input");
const swapIcon = document.querySelector(".dropdown i");

// 1. Populate Dropdowns
for (let select of dropdowns) {
  for (let currCode in countryList) {
    let newOption = document.createElement("option");
    newOption.innerText = currCode;
    newOption.value = currCode;
    if (select.name === "from" && currCode === "USD") {
      newOption.selected = "selected";
    } else if (select.name === "to" && currCode === "INR") {
      newOption.selected = "selected";
    }
    select.append(newOption);
  }

  select.addEventListener("change", (evt) => {
    updateFlag(evt.target);
    updateExchangeRate(); // Feature: Auto-update on currency change
  });
}

// 2. Main Logic to Get Exchange Rate
const updateExchangeRate = async () => {
  let amtVal = amountInput.value;
  if (amtVal === "" || amtVal < 1) {
    amtVal = 1;
    amountInput.value = "1";
  }

  // Feature: Loading State
  msg.innerText = "Getting exchange rate...";

  const fromCode = fromCurr.value.toLowerCase();
  const toCode = toCurr.value.toLowerCase();
  const URL = `${BASE_URL}/${fromCode}.json`;

  try {
    let response = await fetch(URL);
    if (!response.ok) throw new Error("Network issues");
    
    let data = await response.json();
    
    // API logic: rates are nested under the base currency key
    let rate = data[fromCode][toCode];

    let finalAmount = (amtVal * rate).toFixed(2);
    msg.innerText = `${amtVal} ${fromCurr.value} = ${finalAmount} ${toCurr.value}`;
  } catch (error) {
    msg.innerText = "Error: API currently unavailable.";
    console.error("Fetch Error:", error);
  }
};

// 3. Feature: Swap Currency Logic
swapIcon.addEventListener("click", () => {
  let tempCode = fromCurr.value;
  fromCurr.value = toCurr.value;
  toCurr.value = tempCode;

  // Update flags and trigger rate refresh
  updateFlag(fromCurr);
  updateFlag(toCurr);
  updateExchangeRate();
});

// 4. Feature: Live Input (Converts as you type)
amountInput.addEventListener("input", () => {
  updateExchangeRate();
});

// Helper: Update Flags
const updateFlag = (element) => {
  let currCode = element.value;
  let countryCode = countryList[currCode];
  let newSrc = `https://flagsapi.com/${countryCode}/flat/64.png`;
  let img = element.parentElement.querySelector("img");
  img.src = newSrc;
};

// Button Click Event
btn.addEventListener("click", (evt) => {
  evt.preventDefault();
  updateExchangeRate();
});

// Initial Load
window.addEventListener("load", () => {
  updateExchangeRate();
});