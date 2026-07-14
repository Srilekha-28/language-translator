const inputText = document.getElementById("inputText");
const charCount = document.getElementById("charCount");
const resultText = document.getElementById("resultText");

const sourceLang = document.getElementById("sourceLang");
const targetLang = document.getElementById("targetLang");

const translateBtn = document.getElementById("translateBtn");
const copyBtn = document.getElementById("copyBtn");
const speakBtn = document.getElementById("speakBtn");
const voiceBtn = document.getElementById("voiceBtn");
const clearBtn = document.getElementById("clearBtn");
const swapBtn = document.getElementById("swapBtn");

const message = document.getElementById("message");
const loader = document.getElementById("loader");
const darkModeBtn = document.getElementById("darkModeBtn");
const clearHistoryBtn =
document.getElementById("clearHistoryBtn");


// Translate Button
translateBtn.addEventListener("click", translateText);


// Translate Function
async function translateText() {

    const text = inputText.value.trim();
if(sourceLang.value === targetLang.value){
    showMessage("Please select two different languages");
    return;
}
    if (text === "") {
         loader.style.display = "none";
        showMessage("Please enter text to translate");
        return;
    }

    loader.style.display = "block";
    resultText.value = "";

    try {

        const response = await fetch(
            `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang.value}|${targetLang.value}`
        );

        const data = await response.json();
        console.log(data);

        resultText.value =
            data.responseData.translatedText;

        saveHistory(
            text,
            data.responseData.translatedText
        );

        loader.style.display = "none";

    }
    catch (error) {

        loader.style.display = "none";

        resultText.value = "";

        showMessage(
            "Translation failed. Please try again."
        );
    }
}


// Copy Feature
copyBtn.addEventListener("click", () => {

    if (resultText.value === "") return;

    navigator.clipboard.writeText(
        resultText.value
    );

    showMessage("Copied Successfully!");
});


// Clear Feature
clearBtn.addEventListener("click", () => {

    inputText.value = "";
    resultText.value = "";
    message.textContent = "";

    charCount.textContent = "0 Characters";
});


// Swap Languages Feature
swapBtn.addEventListener("click", () => {

    let tempLang = sourceLang.value;
    sourceLang.value = targetLang.value;
    targetLang.value = tempLang;

    let tempText = inputText.value;
    inputText.value = resultText.value;
    resultText.value = tempText;

});


// Message Function
function showMessage(text) {

    message.textContent = text;

    setTimeout(() => {
        message.textContent = "";
    }, 2000);

}


// Character Counter
inputText.addEventListener("input", () => {

    charCount.textContent =
        `${inputText.value.length} Characters`;

});


// Load Saved Theme
if (localStorage.getItem("theme") === "true") {
    document.body.classList.add("dark");
}


// Dark Mode Toggle
darkModeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    localStorage.setItem(
        "theme",
        document.body.classList.contains("dark")
    );

});


// Save Translation History
function saveHistory(original, translated) {

    let history =
        JSON.parse(localStorage.getItem("history"))
        || [];

  history.unshift({
    original,
    translated
});

if(history.length > 10){
    history.pop();
}

    localStorage.setItem(
        "history",
        JSON.stringify(history)
    );

    displayHistory();
}


// Display Translation History
function displayHistory() {

    const historyList =
        document.getElementById("historyList");

    let history =
        JSON.parse(localStorage.getItem("history"))
        || [];

    historyList.innerHTML = "";

    history.forEach(item => {

        const li =
            document.createElement("li");

        li.innerHTML =
            `<strong>${item.original}</strong><br>${item.translated}`;

        historyList.appendChild(li);

    });

}


// Speak Translation
speakBtn.addEventListener("click", () => {

    if (resultText.value.trim() === "") {
        showMessage("No translation available");
        return;
    }

    speechSynthesis.cancel();

    const speech =
        new SpeechSynthesisUtterance(
            resultText.value
        );

    speechSynthesis.speak(speech);

});


// Load History On Startup
displayHistory();
voiceBtn.addEventListener("click", () => {

    if (!('webkitSpeechRecognition' in window)) {

        showMessage("Speech Recognition not supported");

        return;
    }

    const recognition =
        new webkitSpeechRecognition();

  const speechLanguages = {
    en: "en-US",
    hi: "hi-IN",
    te: "te-IN",
    fr: "fr-FR",
    es: "es-ES"
};

recognition.lang =
    speechLanguages[sourceLang.value] || "en-US";

    recognition.start();

    showMessage("Listening...");

    recognition.onresult = (event) => {

    inputText.value =
        event.results[0][0].transcript;

    charCount.textContent =
        `${inputText.value.length} Characters`;

    translateText();

};

    recognition.onerror = () => {

        showMessage("Voice recognition failed");

    };

});
clearHistoryBtn.addEventListener("click", () => {

    localStorage.removeItem("history");

    displayHistory();

    showMessage("History Cleared");

});