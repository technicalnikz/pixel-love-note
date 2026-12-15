const openLetterButton = document.querySelector("#open-letter");
const revealMessageButton = document.querySelector("#reveal-message");
const continueButton = document.querySelector("#continue-button");
const yesButton = document.querySelector("#yes-button");
const notYetButton = document.querySelector("#not-yet-button");
const homeScreen = document.querySelector("#home-screen");
const letterSection = document.querySelector("#letter");
const letterScreen = document.querySelector("#letter-copy-screen");
const questionSection = document.querySelector("#question");
const screens = [homeScreen, letterSection, letterScreen, questionSection];
const answerMessage = document.querySelector("#answer-message");
const questionPhoto = document.querySelector(".question-photo");
const answerDialog = document.querySelector("#answer-dialog");
const answerDialogChoice = document.querySelector("#answer-dialog-choice");
const answerDialogStatus = document.querySelector("#answer-dialog-status");
const cancelAnswerButton = document.querySelector("#cancel-answer");
const confirmAnswerButton = document.querySelector("#confirm-answer");

let selectedAnswer = "";
let isCopyingAnswer = false;

function confirmAnswer(answer) {
  selectedAnswer = answer;
  answerDialogChoice.textContent = `You chose: ${answer}`;
  answerDialogStatus.textContent = "";
  answerDialogStatus.hidden = true;
  answerMessage.textContent = "";
  confirmAnswerButton.textContent = "CONFIRM & COPY";
  confirmAnswerButton.disabled = false;
  cancelAnswerButton.disabled = false;
  answerDialog.showModal();
}

async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (error) {
      console.error("Clipboard API failed; trying the browser fallback.", error);
    }
  }

  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.setAttribute("readonly", "");
  textArea.style.position = "fixed";
  textArea.style.left = "-9999px";
  document.body.append(textArea);

  try {
    textArea.focus();
    textArea.select();
    const copied =
      typeof document.execCommand === "function" && document.execCommand("copy");
    if (!copied) {
      throw new Error("Clipboard access was blocked by the browser.");
    }
  } finally {
    textArea.remove();
  }
}

async function copyAnswer() {
  if (isCopyingAnswer) {
    return;
  }

  isCopyingAnswer = true;
  confirmAnswerButton.disabled = true;
  cancelAnswerButton.disabled = true;
  answerDialogStatus.textContent = "Copying your answer...";
  answerDialogStatus.hidden = false;

  try {
    await copyToClipboard(selectedAnswer);
    answerDialog.close();
    answerMessage.textContent = "Your answer was copied. Paste it into a message.";
    if (selectedAnswer === "YES, LET'S SEE") {
      questionPhoto.classList.add("celebrate");
    }
  } catch (error) {
    console.error("Could not copy the answer.", error);
    answerDialogStatus.textContent =
      error instanceof Error
        ? `Couldn't copy your answer. ${error.message}`
        : "Couldn't copy your answer. Please try again.";
    confirmAnswerButton.textContent = "TRY AGAIN";
    confirmAnswerButton.disabled = false;
    cancelAnswerButton.disabled = false;
  } finally {
    isCopyingAnswer = false;
  }
}

function showScreen(nextScreen) {
  screens.forEach((screen) => {
    screen.hidden = screen !== nextScreen;
  });
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
  window.scrollTo({ top: 0, behavior });
  nextScreen.querySelector("h1, h2").focus({ preventScroll: true });
}

openLetterButton.addEventListener("click", () => {
  showScreen(letterSection);
});

revealMessageButton.addEventListener("click", () => {
  showScreen(letterScreen);
});

continueButton.addEventListener("click", () => {
  showScreen(questionSection);
});

document.querySelector("#back-home").addEventListener("click", () => {
  showScreen(homeScreen);
});

document.querySelector("#back-to-flowers").addEventListener("click", () => {
  showScreen(letterSection);
});

document.querySelector("#back-to-letter").addEventListener("click", () => {
  showScreen(letterScreen);
});

yesButton.addEventListener("click", () => {
  confirmAnswer("YES, LET'S SEE");
});

notYetButton.addEventListener("click", () => {
  confirmAnswer("I NEED A MOMENT");
});

cancelAnswerButton.addEventListener("click", () => {
  answerDialog.close();
});

confirmAnswerButton.addEventListener("click", copyAnswer);

answerDialog.addEventListener("cancel", (event) => {
  if (isCopyingAnswer) {
    event.preventDefault();
  }
});
