const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const processBtn = document.getElementById('processBtn');
const originalBox = document.getElementById('originalBox');
const enhancedBox = document.getElementById('enhancedBox');
const translationBox = document.getElementById('translationBox');
const statusText = document.getElementById('statusText');
const langSelect = document.getElementById('langSelect');
const audioUpload = document.getElementById('audioUpload');


// 🧠 FREE SMART GRAMMAR FIX FUNCTION
function smartFix(text) {
    let corrected = text.trim().toLowerCase();

    // 🔹 Grammar fixes
    corrected = corrected.replace(/\bi is\b/g, "I am");
    corrected = corrected.replace(/\byou is\b/g, "you are");
    corrected = corrected.replace(/\bthey is\b/g, "they are");
    corrected = corrected.replace(/\bhe are\b/g, "he is");
    corrected = corrected.replace(/\bshe are\b/g, "she is");

    // 🔹 Add helping verbs
    if (/^she\s+\w+$/.test(corrected)) corrected = corrected.replace(/^she\s+/, "she is ");
    if (/^he\s+\w+$/.test(corrected)) corrected = corrected.replace(/^he\s+/, "he is ");

    // 🔹 Add articles
    corrected = corrected.replace(/\b(is|are|am)\s+([aeiou])/g, "$1 an $2");
    corrected = corrected.replace(/\b(is|are|am)\s+([^aeiou\s])/g, "$1 a $2");

    // 🔥 🔹 LOGICAL GENDER FIX (NEW)
    if (corrected.includes("he is a girl")) {
        corrected = "she is a girl";
    }
    if (corrected.includes("she is a boy")) {
        corrected = "he is a boy";
    }

    // 🔹 Capitalize
    corrected = corrected.charAt(0).toUpperCase() + corrected.slice(1);

    // 🔹 Full stop
    if (!/[.!?]$/.test(corrected)) {
        corrected += ".";
    }

    return corrected;
}


// 🎤 SPEECH RECOGNITION
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition;
let isRecording = false;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;

    let finalTranscript = '';

    recognition.onstart = function () {
        statusText.innerText = `Listening...`;
        startBtn.disabled = true;
        stopBtn.disabled = false;
    };

    startBtn.addEventListener('click', () => {
        finalTranscript = originalBox.value;
        isRecording = true;
        recognition.lang = langSelect.value;
        recognition.start();
    });

    recognition.onresult = function (event) {
        let interimTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
                finalTranscript += event.results[i][0].transcript;
            } else {
                interimTranscript += event.results[i][0].transcript;
            }
        }

        originalBox.value = finalTranscript + interimTranscript;
    };

    recognition.onend = function () {
        if (isRecording) {
            recognition.start();
        } else {
            statusText.innerText = "Stopped listening.";
            startBtn.disabled = false;
            stopBtn.disabled = true;
        }
    };

    stopBtn.addEventListener('click', () => {
        isRecording = false;
        recognition.stop();
    });

} else {
    statusText.innerText = "Speech Recognition not supported.";
}


// 📁 FILE UPLOAD (placeholder)
audioUpload.addEventListener('change', (event) => {
    if (event.target.files[0]) {
        alert("File upload needs backend (not included in free version).");
    }
});


// 🚀 MAIN PROCESS BUTTON
processBtn.addEventListener('click', async () => {
    const textToProcess = originalBox.value.trim();
    const currentLang = langSelect.value;

    if (!textToProcess) {
        alert("Please provide some text first!");
        return;
    }

    statusText.innerText = "Processing...";
    processBtn.disabled = true;

    try {

        // ✅ ENGLISH (FREE GRAMMAR FIX)
        if (currentLang === 'en-US') {

            const finalEnhancedText = smartFix(textToProcess);

            enhancedBox.value = finalEnhancedText;
            translationBox.value = "No translation needed.";

        }

        // ✅ HINDI → ENGLISH (FREE API)
        else if (currentLang === 'hi-IN') {

            enhancedBox.value = textToProcess;

            const res = await fetch(
                `https://api.mymemory.translated.net/get?q=${encodeURIComponent(textToProcess)}&langpair=hi|en`
            );

            const data = await res.json();

            translationBox.value = data.responseData.translatedText;
        }

        statusText.innerText = "Done ✅";

    } catch (error) {
        console.error(error);
        statusText.innerText = "⚠️ Translation unavailable (No Internet)";
    } finally {
        processBtn.disabled = false;
    }
});