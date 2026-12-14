// ============================================================
// IoT & Blockchain site configuration (index.html, exam.html, questions.html)
// GOOGLE_CLIENT_ID: OAuth client (Web) of the Google Cloud project "MFM Quiz Login", shared with the other course sites
//   of the same origin (https://danpele.github.io). Students sign in with their ASE account; collaborators on the
//   question bank may use another Google account (the backend admits them only if they are on its allow-list).
// BACKEND_URL: the /exec URL of the Google Apps Script web app "IoT & Blockchain 2026-2027 - Exam" (a deployment of its
//   own; installation in the private sources, exam_online/README_RO.md). Not set yet.
// INSTRUCTORS: accounts that see the instructor panel (the backend checks them again).
// Values starting with 'YOUR_' are treated as not configured: the site then hides the exam section, and exam.html and
// questions.html show that the online exam is not configured. The practice quizzes never record scores.
// ============================================================
window.BA_CONFIG = {
    GOOGLE_CLIENT_ID: '1095360272769-rhjjncfor0gumhev6a0l6tnnrnmdrnna.apps.googleusercontent.com',
    BACKEND_URL: 'https://script.google.com/macros/s/AKfycbyYVpm4s0nS-HAP2Cw7mkU6cdMeSmeC73RmP6vy8sB_wVbhyaqJ989J3TzsDQdGfVa8jQ/exec',
    INSTRUCTORS: ['danpele@ase.ro']
};
