// --- Global Elements ---
const grid = document.getElementById('grid-container');
const rowsInput = document.getElementById('rows');
const colsInput = document.getElementById('cols');
const genButton = document.getElementById('generate');
const wordStatusListDiv = document.getElementById('word-status-list');

// --- New Word Control Elements ---
const newWordInput = document.getElementById('new-word-input');
const addWordButton = document.getElementById('add-word-button');
const manageWordListDiv = document.getElementById('manage-words-list');

// --- Global Data ---
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZÁÀÃÂÉÊÍÌÎÓÕÔÚÜÇ";
const directions = [
    { r: 0, c: 1 }, { r: 1, c: 0 }, { r: 1, c: 1 }, { r: 1, c: -1 },
    { r: 0, c: -1 }, { r: -1, c: 0 }, { r: -1, c: -1}, { r: -1, c: 1 }
];

// --- NEW: Word list is now a 'let' variable ---
let targets = [];
const defaultTargets = [
    "DÍGRAFO", "ENCONTROCONSANATAL", "CONSOANTES", "FONEMAS",
    "LETRAS", "DITONGO", "FONOLOGIA", "VOGAIS", "HIATO",
    "SEMIVOGAIS", "ENCONTROVOCÁLICO", "TRITONGO"
];

// --- NEW: localStorage Functions ---

function saveWords() {
    // Saves the current 'targets' array to browser's localStorage
    localStorage.setItem('wordSearchTargets', JSON.stringify(targets));
}

function loadWords() {
    // Loads words from localStorage
    const saved = localStorage.getItem('wordSearchTargets');
    if (saved) {
        targets = JSON.parse(saved);
    } else {
        // If nothing is saved, use the default list
        targets = [...defaultTargets];
    }
}

function renderManageableList() {
    // Updates the "Manage Words" list
    manageWordListDiv.innerHTML = ''; // Clear the list

    targets.forEach(word => {
        const entry = document.createElement('div');
        entry.classList.add('word-entry');
        entry.innerHTML = `
                    <span>${word}</span>
                    <button class="delete-word-btn" data-word="${word}">X</button>
                `;
        manageWordListDiv.appendChild(entry);
    });
}

function addNewWord() {
    const word = newWordInput.value.trim().toUpperCase();
    if (word && !targets.includes(word)) {
        targets.push(word);
        targets.sort((a, b) => a.localeCompare(b)); // Keep it sorted
        saveWords();
        renderManageableList();
        newWordInput.value = ''; // Clear input
    }
}

function deleteWord(e) {
    // Use event delegation to find the delete button
    if (e.target.classList.contains('delete-word-btn')) {
        const wordToDelete = e.target.dataset.word;
        targets = targets.filter(w => w !== wordToDelete);
        saveWords();
        renderManageableList();
    }
}

// --- Main Grid Generation Function ---

function generateGrid() {
    const numRows = parseInt(rowsInput.value);
    const numCols = parseInt(colsInput.value);

    let gridData = Array(numRows).fill(null).map(() => Array(numCols).fill(null));

    let placedWords = [];
    let failedWords = [];

    // We use the global 'targets' array now
    const sortedTargets = [...targets].sort((a, b) => b.length - a.length);

    for (const word of sortedTargets) {
        if (placeWord(word, gridData, numRows, numCols)) {
            placedWords.push(word);
        } else {
            failedWords.push(word);
        }
    }

    // Render the visual grid
    grid.innerHTML = '';
    grid.style.setProperty('--rows', numRows);
    grid.style.setProperty('--cols', numCols);

    for (let r = 0; r < numRows; r++) {
        for (let c = 0; c < numCols; c++) {
            const cell = document.createElement('div');
            cell.classList.add('grid-cell');

            const cellData = gridData[r][c];
            if (cellData) {
                cell.textContent = cellData.char;
                cell.classList.add('target');
            } else {
                cell.textContent = alphabet[Math.floor(Math.random() * alphabet.length)];
            }
            grid.appendChild(cell);
        }
    }

    // Update the word status list
    let wordsHtml = "<h3>Palavras para encontrar:</h3>";
    placedWords.forEach(word => {
        wordsHtml += `<div>${word.toUpperCase()}</div>`;
    });

    if (failedWords.length > 0) {
        wordsHtml += "<h3>Não couberam:</h3>";
        failedWords.forEach(word => {
            wordsHtml += `<div class="word-failed">${word.toUpperCase()}</div>`;
        });
    }
    wordStatusListDiv.innerHTML = wordsHtml;
}

// --- (Word Placement logic - no changes) ---

function placeWord(word, gridData, numRows, numCols) {
    const wordUpper = word.toUpperCase();
    let attempts = 0;
    const maxAttempts = 100;

    const maxDimension = Math.max(numRows, numCols);
    if (word.length > maxDimension) {
        return false;
    }

    while (attempts < maxAttempts) {
        attempts++;
        let dir = directions[Math.floor(Math.random() * directions.length)];
        let startRow = Math.floor(Math.random() * numRows);
        let startCol = Math.floor(Math.random() * numCols);

        if (checkFit(wordUpper, gridData, startRow, startCol, dir, numRows, numCols)) {
            for (let i = 0; i < wordUpper.length; i++) {
                let r = startRow + i * dir.r;
                let c = startCol + i * dir.c;
                gridData[r][c] = { char: wordUpper[i] };
            }
            return true;
        }
    }
    return false;
}

function checkFit(word, gridData, startRow, startCol, dir, numRows, numCols) {
    for (let i = 0; i < word.length; i++) {
        let r = startRow + i * dir.r;
        let c = startCol + i * dir.c;
        if (r < 0 || r >= numRows || c < 0 || c >= numCols) {
            return false;
        }
        const existing = gridData[r][c];
        if (existing && existing.char !== word[i]) {
            return false;
        }
    }
    return true;
}

// --- Initialize Page ---

// Add event listeners
genButton.addEventListener('click', generateGrid);
addWordButton.addEventListener('click', addNewWord);
manageWordListDiv.addEventListener('click', deleteWord);

// Allow pressing 'Enter' to add a word
newWordInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addNewWord();
    }
});

// Load, render, and generate on page start
loadWords();
renderManageableList();
generateGrid();