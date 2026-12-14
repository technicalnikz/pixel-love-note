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

function emailAnswer(answer) {
  const subject = "A response to your note";
  const body = `She selected: ${answer}`;
  const emailUrl = `mailto:technicalnikz03@gmail.com?${new URLSearchParams({
    subject,
    body,
  })}`;

  window.location.href = emailUrl;
  answerMessage.textContent = "If your email app opens, press Send to share your answer.";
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
  emailAnswer("YES, LET'S SEE");
  questionArt.classList.add("celebrate");
});

notYetButton.addEventListener("click", () => {
  emailAnswer("I NEED A MOMENT");
});
