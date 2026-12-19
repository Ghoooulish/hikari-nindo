/* ========================================
   HIKARI — AUTOMATIC RYO LEDGER
   ======================================== */

function updateHikariLedger() {
    document.querySelectorAll(".hikari-statsWrap").forEach(template => {

        const ledger = template.querySelector(".hs-ledger");

        if (!ledger) return;

        let earned = 0;
        let spent = 0;

        ledger.querySelectorAll("[data-amount]").forEach(entry => {

            const amount = Number(entry.dataset.amount);

            if (!Number.isFinite(amount)) return;

            if (amount > 0) {
                earned += amount;
            } else {
                spent += Math.abs(amount);
            }

            const display = entry.querySelector(".hs-ledger-amount");

            if (display) {
                display.textContent =
                    (amount >= 0 ? "+" : "−") +
                    Math.abs(amount).toLocaleString("en-GB");

                display.classList.toggle("hs-income", amount > 0);
                display.classList.toggle("hs-expense", amount < 0);
            }

        });

        const totals = {
            ".hs-balance": earned - spent,
            ".hs-earned": earned,
            ".hs-spent": spent
        };

        Object.entries(totals).forEach(([selector, amount]) => {

            const element = template.querySelector(selector);

            if (element) {
                element.textContent =
                    "両 " + amount.toLocaleString("en-GB");
            }

        });

    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", updateHikariLedger);
} else {
    updateHikariLedger();
}