export function initializeQuote() {
    const quoteText = document.querySelector("#quote-text");
    const quoteAuthor = document.querySelector("#quote-author");
    const quoteStatus = document.querySelector("#quote-status");
    const refreshButton = document.querySelector("#quote-refresh");

    if (!quoteText || !quoteAuthor || !quoteStatus || !refreshButton) {
        throw new Error("Quote widget elements are missing from the dashboard");
    }

    async function loadQuote() {
        refreshButton.disabled = true;
        quoteText.setAttribute("aria-busy", "true");
        quoteStatus.classList.remove("error");
        quoteStatus.textContent = "Fetching a quote...";

        try {
            const response = await fetch("https://dummyjson.com/quotes/random");
            if (!response.ok) {
                throw new Error(`Quote service returned ${response.status}`);
            }

            const data = await response.json();
            if (typeof data.quote !== "string" || typeof data.author !== "string") {
                throw new Error("Quote service returned an invalid quote");
            }

            quoteText.textContent = data.quote;
            quoteAuthor.textContent = `— ${data.author}`;
            quoteStatus.textContent = "Quote loaded.";
        } catch (error) {
            console.error("Could not load a quote:", error);
            quoteText.textContent = "A quote could not be loaded right now.";
            quoteAuthor.textContent = "";
            quoteStatus.classList.add("error");
            quoteStatus.textContent = "Check your connection, then try New quote.";
        } finally {
            quoteText.setAttribute("aria-busy", "false");
            refreshButton.disabled = false;
        }
    }

    refreshButton.addEventListener("click", loadQuote);
    loadQuote();
}
