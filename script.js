let currentWord = 1;
let currentLetter = 1;
let todaysWord = '';
let guessedWord = '';


async function getTodaysWord() {
    const promise = await fetch("https://words.dev-apis.com/word-of-the-day");
    const processedResponse = await promise.json();
    todaysWord = processedResponse.word;
}

async function validateWord(word) {
    const promise = await fetch("https://words.dev-apis.com/validate-word",
        {
            method: "POST",
            body: JSON.stringify({
                "word": word
            })
        }
    );
    const processedResponse = await promise.json();
    return processedResponse.validWord;
}

function isLetter(string){
    return /^[a-zA-Z]$/.test(string);
}

async function updateCells(word) {
    const hashmap = new Map();

    for (let i = 0; i < todaysWord.length; i++) {
        const letter = todaysWord[i];
        if (hashmap.has(letter)){
            hashmap.set(letter, hashmap.get(letter) + 1);
        }
        else {
            hashmap.set(letter, 1);
        }
    }

    for (let i = 0; i < word.length; i++) {
        const letter = word[i];
        const cell = document.querySelector(`#\\3${currentWord}-\\3${i + 1}`);

        if (letter === todaysWord[i]){
            cell.classList.add("correct");
            hashmap.set(letter, hashmap.get(letter) - 1);
        }
    }
    
    for (let i = 0; i < word.length; i++) {
        const letter = word[i];
        const cell = document.querySelector(`#\\3${currentWord}-\\3${i + 1}`);

        if (letter === todaysWord[i]){
            continue;
        }
        else if(hashmap.has(letter) && hashmap.get(letter) > 0) {
            cell.classList.add("wrong-place");
            hashmap.set(letter, hashmap.get(letter) - 1);
        }
        else {
            cell.classList.add("wrong");
        }
    }


}

let gridContainr = document.querySelector(".grid-container");
gridContainr.addEventListener("keyup", async function(event) {
    if (event.keyCode == 8){
        currentLetter = Math.max(1, currentLetter - 1);
        const currentCell = document.querySelector(`#\\3${currentWord}-\\3${currentLetter}`);
        currentCell.innerText = '';
    }
    else if (currentLetter == 6 && 0 < currentWord && currentWord < 7 && event.keyCode == 13){
        guessedWord = '';
        let cell;
        for (let i = 1; i < 6; i++) {
            cell = document.querySelector(`#\\3${currentWord}-\\3${i}`);
            guessedWord += cell.innerText.toLowerCase();
        }
        console.log(guessedWord);
        
        const isValid = await validateWord(guessedWord);
        
        if (isValid){
            console.log("Valid");
            updateCells(guessedWord);
            currentWord++;
            currentLetter = 1;
            if (guessedWord === todaysWord) {
                const h2 = document.querySelector(".won");
                h2.innerText = "You Won!";
                currentWord = 10;
            }
            else if (currentWord >= 7){
                const h2 = document.querySelector(".won");
                h2.innerText = "You Lost! :(";
                currentWord = 10;
            }
        }
    }
    else if (0 < currentLetter && currentLetter < 6 && 0 < currentWord && currentWord < 7 && isLetter(event.key)){
        const currentCell = document.querySelector(`#\\3${currentWord}-\\3${currentLetter}`);
        currentCell.innerText = event.key;
        currentLetter = Math.min(6, currentLetter + 1);
    }
});

getTodaysWord();