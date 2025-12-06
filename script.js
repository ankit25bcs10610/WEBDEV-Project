const transcriptText = document.getElementById("note-text");
const startBtn = document.getElementById("start-btn");
const stopBtn = document.getElementById("stop-btn");
const clearBtn = document.getElementById("clear-btn");
const saveBtn = document.getElementById("save-btn");
const statusText = document.getElementById("status-text");
const statusIndicator = document.getElementById("status-indicator");
const supportMessage = document.getElementById("support-msg");
const notesList = document.getElementById("notes-list");
const noteCountChip = document.getElementById("note-count-chip");

// --- 2. GLOBAL STATE ---
let recognition = null;
let isListening = false;
let finalTranscript = "";
let notesArray = [];

// --- 3. UTILITY FUNCTIONS ---

function updateStatus(text, listeningState) {
    statusText.textContent = text;
    statusIndicator.classList.toggle("listening", listeningState);
    
    startBtn.disabled = listeningState || !recognition;
    stopBtn.disabled = !listeningState || !recognition;
}

function formatTime(date) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function updateNotesUI() {
    notesList.innerHTML = "";
    
    if (notesArray.length === 0) {
        notesList.innerHTML = '<div class="empty-state">No notes yet. Dictate something and hit “Save Note” to get started.</div>';
        noteCountChip.textContent = "0 notes";
        return;
    }
    
    noteCountChip.textContent = notesArray.length === 1 ? "1 note" : notesArray.length + " notes";
    
    notesArray.slice().reverse().forEach(note => {
        const noteElement = document.createElement("div");
        noteElement.className = "note";
        noteElement.innerHTML = `
            <div class="note-meta">
                <span>${note.label}</span>
                <span>${note.time}</span>
            </div>
            <div class="note-text">${note.text}</div>
        `;
        notesList.appendChild(noteElement);
    });
}


// --- 4. SPEECH RECOGNITION LOGIC ---

function initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        supportMessage.textContent = "Your browser does not support SpeechRecognition.";
        updateStatus("Not supported", false);
        return;
    }

    supportMessage.textContent = "SpeechRecognition is available \u2713";
    recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;

    // API CALLBACKS (Event Handling)
    recognition.onstart = () => {
        isListening = true;
        finalTranscript = transcriptText.value || "";
        updateStatus("Listening\u2026 speak now", true);
    };

    recognition.onerror = (event) => {
        updateStatus("Error: " + event.error, false);
        isListening = false;
    };

    recognition.onend = () => {
        isListening = false;
        updateStatus("Stopped \u00b7 Not listening", false);
    };

    recognition.onresult = (event) => {
        let interimTranscript = "";
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            const transcript = result[0].transcript;
            
            if (result.isFinal) {
                finalTranscript += transcript + " ";
            } else {
                interimTranscript += transcript;
            }
        }
        transcriptText.value = (finalTranscript + interimTranscript).trimStart();
    };

    updateStatus("Ready \u00b7 Click Start to begin", false);
}


// --- 5. MAIN EXECUTION & DOM EVENT LISTENERS ---

document.addEventListener("DOMContentLoaded", () => {
    initSpeechRecognition();

    startBtn.addEventListener("click", () => {
        if (!recognition || isListening) return;
        finalTranscript = transcriptText.value || "";
        recognition.start();
    });

    stopBtn.addEventListener("click", () => {
        if (!recognition || !isListening) return;
        recognition.stop();
    });

    clearBtn.addEventListener("click", () => {
        finalTranscript = "";
        transcriptText.value = "";
    });

    saveBtn.addEventListener("click", () => {
        const text = transcriptText.value.trim();
        if (!text) return;

        const now = new Date();
        notesArray.push({
            text,
            time: formatTime(now),
            label: "Note " + (notesArray.length + 1)
        });

        updateNotesUI();
        finalTranscript = "";
        transcriptText.value = "";
    });
});