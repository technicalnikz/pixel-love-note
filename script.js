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
const questionArt = document.querySelector(".question-art");
const answerDialog = document.querySelector("#answer-dialog");
const answerDialogChoice = document.querySelector("#answer-dialog-choice");
const answerDialogStatus = document.querySelector("#answer-dialog-status");
const cancelAnswerButton = document.querySelector("#cancel-answer");
const confirmAnswerButton = document.querySelector("#confirm-answer");

let selectedAnswer = "";
let isSendingAnswer = false;
let deliveryUncertain = false;

function confirmAnswer(answer) {
  selectedAnswer = answer;
  deliveryUncertain = false;
  answerDialogChoice.textContent = `You chose: ${answer}`;
  answerDialogStatus.textContent = "";
  answerDialogStatus.hidden = true;
  answerMessage.textContent = "";
  confirmAnswerButton.textContent = "CONFIRM & SEND";
  confirmAnswerButton.disabled = false;
  cancelAnswerButton.disabled = false;
  answerDialog.showModal();
}

async function sendAnswer() {
  if (isSendingAnswer) {
    return;
  }

  if (deliveryUncertain) {
    answerDialog.close();
    answerMessage.textContent = "Check your inbox before trying to send your answer again.";
    return;
  }

  isSendingAnswer = true;
  confirmAnswerButton.disabled = true;
  cancelAnswerButton.disabled = true;
  answerDialogStatus.textContent = "Sending your answer...";
  answerDialogStatus.hidden = false;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 15000);
  let responseReceived = false;

  try {
    const response = await fetch("https://formsubmit.co/ajax/technicalnikz03@gmail.com", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        _subject: "A response to your note",
        name: "Kristine Joy Paez",
        message: `She selected: ${selectedAnswer}`,
      }),
    });
    responseReceived = true;
    let result;

    try {
      result = await response.json();
    } catch {
      deliveryUncertain = true;
      throw new Error("The email service returned an unreadable response.");
    }

    if (!response.ok) {
      deliveryUncertain = true;
    }

    if (!response.ok || !result || (result.success !== true && result.success !== "true")) {
      const serviceMessage =
        result && typeof result.message === "string" ? ` ${result.message}` : "";
      throw new Error(
        `The email service could not send your answer (HTTP ${response.status}).${serviceMessage}`,
      );
    }

    answerDialog.close();
    answerMessage.textContent = "Your answer has been submitted.";
    if (selectedAnswer === "YES, LET'S SEE") {
      questionArt.classList.add("celebrate");
    }
  } catch (error) {
    console.error("Could not email the answer.", error);
    if (!responseReceived) {
      deliveryUncertain = true;
    }
    answerDialogStatus.textContent = deliveryUncertain
      ? "We couldn't confirm delivery. Check your inbox before trying again to avoid duplicates."
      : error instanceof Error
        ? `Couldn't send your answer. ${error.message}`
        : "Couldn't send your answer. Please try again.";
    confirmAnswerButton.textContent = deliveryUncertain ? "CLOSE" : "TRY AGAIN";
    confirmAnswerButton.disabled = false;
    cancelAnswerButton.disabled = false;
  } finally {
    window.clearTimeout(timeoutId);
    isSendingAnswer = false;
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

confirmAnswerButton.addEventListener("click", sendAnswer);

answerDialog.addEventListener("cancel", (event) => {
  if (isSendingAnswer) {
    event.preventDefault();
  }
});
