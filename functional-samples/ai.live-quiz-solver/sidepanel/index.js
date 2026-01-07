/* global LanguageModel */

const quizInput = document.querySelector('#quiz-input');
const buttonCapture = document.querySelector('#button-capture');
const buttonReset = document.querySelector('#button-reset');
const buttonSolve = document.querySelector('#button-solve');
const elementResponse = document.querySelector('#response');
const elementLoading = document.querySelector('#loading');
const elementError = document.querySelector('#error');

let session;

function updateSolveState() {
  if (quizInput.value.trim()) {
    buttonSolve.removeAttribute('disabled');
  } else {
    buttonSolve.setAttribute('disabled', '');
  }
}

async function ensureSession() {
  if (!('LanguageModel' in self)) {
    throw new Error('LanguageModel API is not available in this browser.');
  }

  if (!session) {
    session = await LanguageModel.create({
      initialPrompts: [
        {
          role: 'system',
          content:
            'You are a fast, accurate quiz helper. Answer using the provided question and options only.'
        }
      ],
      temperature: 0.2,
      topK: 3
    });
  }

  return session;
}

async function solveQuiz() {
  const prompt = quizInput.value.trim();
  if (!prompt) {
    return;
  }

  showLoading();

  try {
    const model = await ensureSession();
    const response = await model.prompt(
      `Answer the following quiz. Provide the best choice and a short explanation.\n\n${prompt}`
    );
    showResponse(response);
  } catch (error) {
    showError(error);
  }
}

async function captureSelection() {
  hide(elementError);
  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });
    if (!tab?.id) {
      throw new Error('No active tab found.');
    }

    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => window.getSelection().toString()
    });

    if (!result) {
      throw new Error('Select the quiz text on the page first.');
    }

    quizInput.value = result.trim();
    updateSolveState();
  } catch (error) {
    showError(error);
  }
}

function showLoading() {
  hide(elementResponse);
  hide(elementError);
  elementLoading.removeAttribute('hidden');
}

function showResponse(response) {
  elementResponse.textContent = response;
  elementResponse.removeAttribute('hidden');
  elementLoading.setAttribute('hidden', '');
  hide(elementError);
}

function showError(error) {
  elementError.textContent = error?.message ?? String(error);
  elementError.removeAttribute('hidden');
  elementLoading.setAttribute('hidden', '');
  hide(elementResponse);
}

function hide(element) {
  element.setAttribute('hidden', '');
}

function reset() {
  if (session) {
    session.destroy();
    session = null;
  }
  quizInput.value = '';
  updateSolveState();
  hide(elementError);
  hide(elementResponse);
  elementLoading.setAttribute('hidden', '');
}

quizInput.addEventListener('input', updateSolveState);
buttonSolve.addEventListener('click', solveQuiz);
buttonCapture.addEventListener('click', captureSelection);
buttonReset.addEventListener('click', reset);

chrome.storage.session.get('quizSelection').then(({ quizSelection }) => {
  if (quizSelection) {
    quizInput.value = quizSelection;
    updateSolveState();
  }
});

chrome.storage.session.onChanged.addListener((changes) => {
  if (changes.quizSelection?.newValue) {
    quizInput.value = changes.quizSelection.newValue;
    updateSolveState();
  }
});
