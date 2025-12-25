// FAQ Dataset
const faqs = [
    { question: "What is your return policy?", answer: "You can return items within 30 days." },
    { question: "How can I track my order?", answer: "Use the tracking link sent to your email." },
    { question: "Do you provide customer support?", answer: "Yes, we provide 24/7 customer support." },
    { question: "What payment methods are accepted?", answer: "We accept cards, UPI and net banking." }
];

// Stop words
const stopWords = ["is","the","a","an","of","to","in","your","you","we","can"];

// Load chat history
window.onload = loadHistory;

// NLP Preprocessing
function preprocess(text) {
    return text.toLowerCase()
        .replace(/[^a-z\s]/g, "")
        .split(" ")
        .filter(word => word && !stopWords.includes(word));
}

// Vector creation
function vectorize(tokens, vocab) {
    return vocab.map(word => tokens.includes(word) ? 1 : 0);
}

// Cosine similarity
function cosineSimilarity(v1, v2) {
    const dot = v1.reduce((sum, val, i) => sum + val * v2[i], 0);
    const mag1 = Math.sqrt(v1.reduce((s, v) => s + v * v, 0));
    const mag2 = Math.sqrt(v2.reduce((s, v) => s + v * v, 0));
    return mag1 && mag2 ? dot / (mag1 * mag2) : 0;
}

// Find best FAQ answer
function getBestAnswer(query) {
    let bestScore = 0;
    let bestAnswer = "Sorry, I couldn't understand your question.";

    const userTokens = preprocess(query);

    faqs.forEach(faq => {
        const faqTokens = preprocess(faq.question);
        const vocab = [...new Set([...userTokens, ...faqTokens])];
        const userVec = vectorize(userTokens, vocab);
        const faqVec = vectorize(faqTokens, vocab);
        const score = cosineSimilarity(userVec, faqVec);

        if (score > bestScore) {
            bestScore = score;
            bestAnswer = faq.answer;
        }
    });
    return bestAnswer;
}

// Send message
function sendMessage() {
    const input = document.getElementById("userInput");
    const chatBox = document.getElementById("chat-box");

    if (!input.value.trim()) return;

    const userMsg = { type: "user", text: input.value };
    chatBox.innerHTML += `<div class="user">${input.value}</div>`;

    const botReply = getBestAnswer(input.value);
    const botMsg = { type: "bot", text: botReply };
    chatBox.innerHTML += `<div class="bot">${botReply}</div>`;

    saveMessage(userMsg);
    saveMessage(botMsg);

    input.value = "";
    chatBox.scrollTop = chatBox.scrollHeight;
}

// Save chat history
function saveMessage(msg) {
    const history = JSON.parse(localStorage.getItem("chatHistory")) || [];
    history.push(msg);
    localStorage.setItem("chatHistory", JSON.stringify(history));
}

// Load history
function loadHistory() {
    const chatBox = document.getElementById("chat-box");
    const history = JSON.parse(localStorage.getItem("chatHistory")) || [];
    history.forEach(msg => {
        chatBox.innerHTML += `<div class="${msg.type}">${msg.text}</div>`;
    });
}

// Clear history
function clearHistory() {
    localStorage.removeItem("chatHistory");
    document.getElementById("chat-box").innerHTML = "";
}
