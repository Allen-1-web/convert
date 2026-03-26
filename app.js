/* V1 Currency Converter
   По уточнению: 1 "из" = N "в".
*/

function parseNumberLoose(value) {
  const normalized = String(value).trim().replace(/\s+/g, "").replace(",", ".");
  if (normalized === "") return NaN;
  return Number(normalized);
}

function formatNumberRu(value) {
  return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 6 }).format(
    value
  );
}

function formatForInput(value) {
  // Делаем вид для поля ввода максимально "человеческим" и без хвоста нулей.
  // 10 знаков после запятой — достаточно для типовых конвертаций в учебном V1/V2.
  const fixed = Number(value).toFixed(10);
  return fixed.replace(/\.?0+$/, "");
}

document.addEventListener("DOMContentLoaded", () => {
  const amountEl = document.getElementById("amount");
  const fromEl = document.getElementById("fromCurrency");
  const toEl = document.getElementById("toCurrency");
  const rateEl = document.getElementById("rate");
  const resultEl = document.getElementById("result");
  const errorEl = document.getElementById("error");
  const btn = document.getElementById("convertBtn");
  const swapBtn = document.getElementById("swapBtn");

  if (
    !amountEl ||
    !fromEl ||
    !toEl ||
    !rateEl ||
    !resultEl ||
    !errorEl ||
    !btn ||
    !swapBtn
  ) {
    // Если разметка поменялась — лучше увидеть ошибку в консоли.
    // eslint-disable-next-line no-console
    console.error("Converter elements not found");
    return;
  }

  btn.addEventListener("click", () => {
    const amount = parseNumberLoose(amountEl.value);
    const rate = parseNumberLoose(rateEl.value);
    const from = String(fromEl.value || "").toUpperCase();
    const to = String(toEl.value || "").toUpperCase();

    resultEl.textContent = "";
    errorEl.textContent = "";

    if (!from || !to) {
      errorEl.textContent = "Выберите валюты «из» и «в».";
      return;
    }

    if (Number.isNaN(amount)) {
      errorEl.textContent = "Сумма должна быть числом.";
      return;
    }

    if (amount < 0) {
      errorEl.textContent = "Сумма не может быть отрицательной.";
      return;
    }

    if (Number.isNaN(rate)) {
      errorEl.textContent = "Курс должен быть числом.";
      return;
    }

    if (rate <= 0) {
      errorEl.textContent = "Курс должен быть больше 0.";
      return;
    }

    const converted = amount * rate;
    if (!Number.isFinite(converted)) {
      errorEl.textContent = "Невозможно выполнить расчет. Проверьте ввод.";
      return;
    }

    resultEl.textContent = `${formatNumberRu(amount)} ${from} = ${formatNumberRu(
      converted
    )} ${to}`;
  });

  swapBtn.addEventListener("click", () => {
    // В результате swap "направление" меняется:
    // - меняем местами валюты
    // - инвертируем курс, чтобы поле `rate` по-прежнему означало: 1 из = N в
    const from = String(fromEl.value || "").toUpperCase();
    const to = String(toEl.value || "").toUpperCase();

    if (!from || !to) return;

    const rate = parseNumberLoose(rateEl.value);

    // Меняем валюты
    fromEl.value = to;
    toEl.value = from;

    // Инвертируем курс при валидном числе
    if (!Number.isNaN(rate) && rate > 0) {
      const inverted = 1 / rate;
      rateEl.value = formatForInput(inverted);
    }

    resultEl.textContent = "";
    errorEl.textContent = "";
  });
});

