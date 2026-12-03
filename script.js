
const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");

// Use let because the origin text changes when a new paragraph is selected.
let originText = document.querySelector("#origin-text p").innerHTML;


//additional feature: Usernames and Difficulty Levels
const username = document.querySelector("#username");
const difficulty = document.querySelector("#difficulty");
const startButton = document.querySelector("#start");
const countdown = document.querySelector("#countdown");
const wpmDisplay = document.querySelector("#wpm");
const errorDisplay = document.querySelector("#errors");

// Select the leaderboard for each difficulty.
const easyScoreList = document.querySelector("#easy-scores");
const mediumScoreList = document.querySelector("#medium-scores");
const hardScoreList = document.querySelector("#hard-scores");


// Timer array = minutes, seconds, hundredths, total hundredths.
let timer = [0, 0, 0, 0];
let interval;
let timerRunning = false;
let startTime = 0;
let timerSpeed = 30;
let countdownTimeout;


// Track mistakes during the current session
let errors = 0;
let previousText = "";


// Separate score arrays for each difficulty.
let easyScores = [];
let mediumScores = [];
let hardScores = [];

// Retrieve previously saved Easy scores.
if (localStorage.getItem("easyScores") !== null) {
    easyScores = JSON.parse(localStorage.getItem("easyScores"));
}

// Retrieve previously saved Medium scores.
if (localStorage.getItem("mediumScores") !== null) {
    mediumScores = JSON.parse(localStorage.getItem("mediumScores"));
}

// Retrieve previously saved Hard scores.
if (localStorage.getItem("hardScores") !== null) {
    hardScores = JSON.parse(localStorage.getItem("hardScores"));
}


// Five paragraphs for each difficulty. 

// Easy difficulty text array
let easyTexts = [
    "Red lorry, yellow lorry.",
    "Six slippery snails.",
    "Four fine fresh fish.",
    "Blue balloons bounce badly.",
    "Eleven little elephants."
];

// Medium difficulty text array
let mediumTexts = [
    "She sells seashells by the seashore.",
    "A big black bug bit a big black bear.",
    "Fresh fried fish, fish fresh fried.",
    "I scream, you scream, we all scream for ice cream.",
    "Six sleek swans swam swiftly southwards."
];

// Hard difficulty text array
let hardTexts = [
    "Peter Piper picked a peck of pickled peppers. How many pickled peppers did Peter Piper pick?",
    "How much wood would a woodchuck chuck if a woodchuck could chuck wood?",
    "Betty Botter bought some butter, but she said the butter was bitter.",
    "If two witches were watching two watches, which witch would watch which watch?",
    "The sixth sick sheikh's sixth sheep's sick."
];


// Selects a random text based on the selected difficulty.
function randomText() {

    // Stores the array of texts for the selected difficulty.
    let textArray;

    // Checks if the selected difficulty is easy.
    if (difficulty.value === "easy") {
        textArray = easyTexts;
        timerSpeed = 30;//number of milliseconds between each timer update for easy difficulty

    // Checks if the selected difficulty is medium.
    } else if (difficulty.value === "medium") {
        textArray = mediumTexts;
        timerSpeed = 20;//number of milliseconds between each timer update for medium difficulty

    // Uses hard difficulty if easy or medium is not selected.
    } else {
        textArray = hardTexts;
        timerSpeed = 10;//number of milliseconds between each timer update for hard difficulty
    }

    // Generates a random index within the selected array.
    let randomNumber = Math.floor(Math.random() * textArray.length);

    // Gets the text from the array using the random index.
    originText = textArray[randomNumber];

    // Displays the randomly selected text on the webpage.
    document.querySelector("#origin-text p").innerHTML = originText;
}


// For aesthetics: Adds a leading zero to numbers 9 or below.

function leadingZero(time) {

    // Checks if the number is 9 or below.
    if (time <= 9) {

        // Adds a zero before the number.
        time = "0" + time;
    }

    // Returns the formatted time.
    return time;
}


// Runs the timer while the user is typing.
function runTimer() {

    // Calculates the total elapsed time in hundredths of a second.
    timer[3] = Math.floor((Date.now() - startTime) / 10);

    // Calculates the number of minutes.
    timer[0] = Math.floor(timer[3] / 6000);

    // Calculates the remaining seconds.
    timer[1] = Math.floor(timer[3] / 100) % 60;

    // Calculates the remaining hundredths of a second.
    timer[2] = timer[3] % 100;

    // Displays the timer in minutes, seconds, and hundredths.
    // Uses leadingZero to keep the display consistent.
    theTimer.innerHTML = leadingZero(timer[0]) + ":" +
                         leadingZero(timer[1]) + ":" +
                         leadingZero(timer[2]);

    // Updates the user's words per minute.
    calculateWPM();
}


// Checks if the user's typed text matches the original text.
function spellCheck() {

    // Stops checking if the textarea is disabled.
    if (testArea.disabled === true) {
        return;
    }

    // Gets the text entered by the user.
    let textEntered = testArea.value;

    // Gets the same amount of characters from the original text
    let originTextMatch = originText.substring(0, textEntered.length);

    // Counts the user's typing errors
    countErrors();

    // Checks if the user has completed the typing test
    if (textEntered === originText) {

        // Updates the timer one last time and stops it
        runTimer();
        clearInterval(interval);

        // Marks the timer as no longer running
        timerRunning = false;

        // Changes the border to green and disables typing
        testWrapper.style.borderColor = "green";
        testArea.disabled = true;

        // Displays the completion message
        countdown.innerHTML = "Completed!";

        // Saves the user's score.
        saveScore();

    // Changes the border to grey if nothing has been typed.
    } else if (textEntered === "") {

        testWrapper.style.borderColor = "grey";

    // Changes the border to blue if the text is correct
    } else if (textEntered === originTextMatch) {

        testWrapper.style.borderColor = "blue";

    // Changes the border to red if the user makes a mistake
    } else {

        testWrapper.style.borderColor = "red";
    }
}


// Starts the timer when the user begins typing.
function start() {

    // Gets the number of characters entered by the user.
    let textEnteredLength = testArea.value.length;

    // Checks if the user has typed, the timer is not running, and the textarea is enabled.
    if (textEnteredLength > 0 &&
        timerRunning === false &&
        testArea.disabled === false) {

        // Marks the timer as running.
        timerRunning = true;

        // Records the current time as the starting time.
        startTime = Date.now();

        // Updates the timer repeatedly based on the selected difficulty.
        interval = setInterval(runTimer, timerSpeed);
    }
}


// Resets the typing test.
function reset() {

    // Stops the timer and any active countdown.
    clearInterval(interval);
    clearTimeout(countdownTimeout);

    // Resets all timer values to zero.
    timer = [0, 0, 0, 0];

    // Marks the timer as no longer running.
    timerRunning = false;
    startTime = 0;

    // Clears the text entered by the user.
    testArea.value = "";

    // Resets the timer display and border color.
    theTimer.innerHTML = "00:00:00";
    testWrapper.style.borderColor = "grey";

    // Resets the error count and previously entered text.
    errors = 0;
    previousText = "";

    // Resets the WPM, error count, and countdown displays.
    wpmDisplay.innerHTML = "0";
    errorDisplay.innerHTML = "0";
    countdown.innerHTML = "";

    // Prevents the user from typing until the next countdown.
    testArea.disabled = true;

    // Allows the user to press the start button again.
    startButton.disabled = false;

    // Allows the user to enter or change their username.
    username.disabled = false;

    // Selects a new random text based on the selected difficulty.
    randomText();
}


// Calculates the user's words per minute.
function calculateWPM() {

    // Gets the total number of characters typed.
    let characters = testArea.value.length;

    // Converts the total elapsed time from hundredths to seconds.
    let seconds = timer[3] / 100;

    // Checks if time has passed to avoid dividing by zero.
    if (seconds > 0) {

        // Divides characters by 5 to estimate the number of words.
        // Divides seconds by 60 to convert time into minutes.
        // Looked up online that the average word length is 5 characters, including spaces and punctuation.
        let wpm = (characters / 5) / (seconds / 60);

        // Rounds the WPM and displays it on the webpage.
        wpmDisplay.innerHTML = Math.round(wpm);

    } else {

        // Displays zero if the timer has not started.
        wpmDisplay.innerHTML = "0";
    }
}


// Counts the user's typing errors.
function countErrors() {

    // Gets the text entered by the user.
    let textEntered = testArea.value;

    // Loops through each character entered by the user.
    for (let i = 0; i < textEntered.length; i++) {

        // Checks if the character is new or has changed.
        if (textEntered[i] !== previousText[i]) {

            // Checks if the character matches the original text.
            if (textEntered[i] !== originText[i]) {

                // Adds one to the total error count.
                errors++;
            }
        }
    }
}

// Data persistence: Save the top three fastest scores.

function saveScore() {

    // Store the username and completion time.
    let newScore = {
        name: username.value.trim(),
        time: timer[3],
        displayTime: theTimer.innerHTML
    };

    let scores;
    let storageName;

    // Select the score array based on the current difficulty.
    if (difficulty.value === "easy") {

        scores = easyScores;
        storageName = "easyScores";

    } else if (difficulty.value === "medium") {

        scores = mediumScores;
        storageName = "mediumScores";

    } else {

        scores = hardScores;
        storageName = "hardScores";
    }

    // Add the new score to the selected array.
    scores.push(newScore);

    // Sort the scores from fastest to slowest.
    scores.sort(function(a, b) {
        return a.time - b.time;
    });

    // Keep only the top three fastest scores.
    if (scores.length > 3) {
        scores.pop();
    }

    // Save the selected difficulty scores in Local Storage.
    localStorage.setItem(storageName, JSON.stringify(scores));

    // Update all three leaderboards.
    displayScores();
}




// Display saved scores using the DOM methods from Week 12.

function displayScores() {

    // Display the scores for each difficulty.
    displayLeaderboard(easyScores, easyScoreList);
    displayLeaderboard(mediumScores, mediumScoreList);
    displayLeaderboard(hardScores, hardScoreList);
}


// Create the leaderboard using the selected array and HTML element.

function displayLeaderboard(scores, scoreList) {

    // Clear the leaderboard before displaying the scores.
    scoreList.innerHTML = "";

    // Loop through the selected score array.
    for (let i = 0; i < scores.length; i++) {

        // Create a new list element.
        let scoreElement = document.createElement("li");

        // Create a text node containing the username and time.
        let scoreText = document.createTextNode(
            scores[i].name + " - " + scores[i].displayTime
        );

        // Add the text node to the list element.
        scoreElement.appendChild(scoreText);

        // Add the list element to the leaderboard.
        scoreList.appendChild(scoreElement);
    }
}



// Additional feature: Countdown Start.

function startCountdown() {

    // Make sure the user enters a username before starting.
    //condition to check if the username input is empty or contains only whitespace
    if (username.value.trim() === "") {

        alert("Please enter a username.");
        username.focus();

        return;
    }

    // Prevent the username from changing during the test.
    username.disabled = true;

    // Disable the textarea and Start Test button.
    testArea.disabled = true;
    startButton.disabled = true;

    //Start the countdown from 3, then 2, then 1, and finally display "Type!".
    // Each setTimeout waits one second before updating the countdown display.
    // The countdown is displayed in the countdown div.
    countdown.innerHTML = "3";

    // Each setTimeout waits one second before updating the countdown display.
    countdownTimeout = setTimeout(function() {

        countdown.innerHTML = "2";

        countdownTimeout = setTimeout(function() {

            countdown.innerHTML = "1";

            countdownTimeout = setTimeout(function() {

                countdown.innerHTML = "Type!";

                // Unlock the textarea only after the countdown finishes.
                testArea.disabled = false;
                testArea.focus();

            }, 1000);// Waits one second before displaying "Type!"

        }, 1000);// Waits one second before displaying "1"

    }, 1000);  // Waits one second before displaying "2"
}


// Event listeners for keyboard input and the reset button:

// The input event detects typing, backspace, and other input changes.
testArea.addEventListener("input", start, false);
testArea.addEventListener("input", spellCheck, false);
resetButton.addEventListener("click", reset, false);


// Additional event listeners for difficulty and countdown.
startButton.addEventListener("click", startCountdown, false);
difficulty.addEventListener("change", reset, false);


// Load a paragraph and display previously saved scores on page load.
randomText();
displayScores();