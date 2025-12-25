const translateBtn = document.getElementById("translateBtn");
const copyBtn = document.getElementById("copyBtn");
const speakBtn = document.getElementById("speakBtn");

translateBtn.addEventListener("click", () => {
    const text = document.getElementById("inputText").value.trim();
    const source = document.getElementById("sourceLang").value;
    const target = document.getElementById("targetLang").value;

    if (!text) {
        alert("Please enter text to translate!");
        return;
    }

    fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=${source}&tl=${target}&dt=t&q=${encodeURIComponent(text)}`)
    .then(res => res.json())
    .then(data => {
        document.getElementById("outputText").value = data[0].map(item => item[0]).join('');
    })
    .catch(err => {
        console.error(err);
        alert("Error while translating. Please try again!");
    });
});

copyBtn.addEventListener("click", () => {
    const outputText = document.getElementById("outputText");
    outputText.select();
    outputText.setSelectionRange(0, 99999);
    navigator.clipboard.writeText(outputText.value);
    alert("Translated text copied to clipboard!");
});

// Text-to-Speech Feature
speakBtn.addEventListener("click", () => {
    const text = document.getElementById("outputText").value.trim();
    if (!text) {
        alert("No translation to speak!");
        return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    // Use the selected target language if supported
    const targetLang = document.getElementById("targetLang").value;
    utterance.lang = targetLang; 
    speechSynthesis.speak(utterance);
});
