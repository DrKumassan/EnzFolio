const foodForm = document.getElementById("food-form");
const foodTableBody = document.querySelector("#food-table tbody");
const totalCaloriesEl = document.getElementById("total-calories");
const totalCarbsEl = document.getElementById("total-carbs");
const totalProteinEl = document.getElementById("total-protein");
const saveMealButton = document.getElementById("save-meal");
const mealNameInput = document.getElementById("meal-name");
const messageEl = document.getElementById("message");
const mealsList = document.getElementById("meals-list");

let foods = [];
const baseFoodButtons = document.querySelectorAll("#presets button");

function formatMetric(value) {
  return Number(value.toFixed(1));
}

function readSavedMeals() {
  try {
    const parsed = JSON.parse(localStorage.getItem("savedMeals") || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function updateTable() {
  foodTableBody.innerHTML = "";
  let calories = 0;
  let carbs = 0;
  let protein = 0;

  foods.forEach((item) => {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = item.name;

    const caloriesCell = document.createElement("td");
    caloriesCell.textContent = String(item.calories);

    const carbsCell = document.createElement("td");
    carbsCell.textContent = String(item.carbs);

    const proteinCell = document.createElement("td");
    proteinCell.textContent = String(item.protein);

    row.append(nameCell, caloriesCell, carbsCell, proteinCell);
    foodTableBody.appendChild(row);

    calories += item.calories;
    carbs += item.carbs;
    protein += item.protein;
  });

  totalCaloriesEl.textContent = String(formatMetric(calories));
  totalCarbsEl.textContent = String(formatMetric(carbs));
  totalProteinEl.textContent = String(formatMetric(protein));
}

function extractEmojis(text) {
  const emojiRegex = /[\p{Emoji_Presentation}\p{Emoji}\u200d\uFE0F]+/gu;
  return text.match(emojiRegex) || [];
}

function renderSavedMeals() {
  const savedMeals = readSavedMeals();
  mealsList.innerHTML = "";

  if (savedMeals.length === 0) {
    const emptyLi = document.createElement("li");
    emptyLi.textContent = "Aucun repas enregistré pour le moment.";
    mealsList.appendChild(emptyLi);
    return;
  }

  savedMeals.forEach((meal) => {
    const mealName = String(meal.name || "");
    const emojis = extractEmojis(mealName).join(" ");
    const title =
      mealName.replace(/[\p{Emoji_Presentation}\p{Emoji}\u200d\uFE0F]+/gu, "").trim() ||
      mealName;

    const li = document.createElement("li");

    const strong = document.createElement("strong");
    strong.textContent = title;
    li.appendChild(strong);

    if (emojis) {
      const emojiDiv = document.createElement("div");
      emojiDiv.className = "meal-emojis";
      emojiDiv.textContent = emojis;
      li.appendChild(emojiDiv);
    }

    const summaryDiv = document.createElement("div");
    summaryDiv.textContent = `Calories: ${meal.calories}, Glucides: ${meal.carbs} g, Protéines: ${meal.protein} g`;
    li.appendChild(summaryDiv);

    mealsList.appendChild(li);
  });
}

foodForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("food-name").value.trim();
  const calories = Number(document.getElementById("food-calories").value);
  const carbs = Number(document.getElementById("food-carbs").value);
  const protein = Number(document.getElementById("food-protein").value);

  if (
    !name ||
    !Number.isFinite(calories) ||
    !Number.isFinite(carbs) ||
    !Number.isFinite(protein) ||
    calories < 0 ||
    carbs < 0 ||
    protein < 0
  ) {
    messageEl.textContent = "Saisis un nom et des valeurs positives valides.";
    messageEl.style.color = "#b91c1c";
    return;
  }

  addFood({ name, calories, carbs, protein });
  foodForm.reset();
  document.getElementById("food-calories").value = 0;
  document.getElementById("food-carbs").value = 0;
  document.getElementById("food-protein").value = 0;
  messageEl.textContent = "Aliment ajouté à la liste.";
  messageEl.style.color = "#065f46";
});

baseFoodButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const name = button.dataset.name || "";
    const calories = Number(button.dataset.calories);
    const carbs = Number(button.dataset.carbs);
    const protein = Number(button.dataset.protein);
    addFood({ name, calories, carbs, protein });
    messageEl.textContent = `Aliment de base ajouté : ${name}`;
    messageEl.style.color = "#065f46";
  });
});

function addFood(item) {
  foods.push(item);
  updateTable();
}

saveMealButton.addEventListener("click", () => {
  const mealName = mealNameInput.value.trim();
  if (!mealName) {
    messageEl.textContent = "Donne un nom au repas avant d'enregistrer.";
    messageEl.style.color = "#b91c1c";
    return;
  }

  if (foods.length === 0) {
    messageEl.textContent = "Ajoute d'abord des aliments au repas.";
    messageEl.style.color = "#b91c1c";
    return;
  }

  const totalCalories = formatMetric(foods.reduce((sum, item) => sum + item.calories, 0));
  const totalCarbs = formatMetric(foods.reduce((sum, item) => sum + item.carbs, 0));
  const totalProtein = formatMetric(foods.reduce((sum, item) => sum + item.protein, 0));

  const savedMeals = readSavedMeals();
  savedMeals.push({
    name: mealName,
    calories: totalCalories,
    carbs: totalCarbs,
    protein: totalProtein,
  });

  try {
    localStorage.setItem("savedMeals", JSON.stringify(savedMeals));
  } catch (error) {
    messageEl.textContent = "Impossible de sauvegarder dans le stockage local.";
    messageEl.style.color = "#b91c1c";
    return;
  }

  mealNameInput.value = "";
  foods = [];
  updateTable();
  renderSavedMeals();
  messageEl.textContent = `Repas "${mealName}" enregistré avec succès.`;
  messageEl.style.color = "#065f46";
});

window.addEventListener("load", () => {
  renderSavedMeals();
  updateTable();
});
