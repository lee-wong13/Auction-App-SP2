import "../../style.css";
import { footerHtml } from "../../ui/footer.js";
import { registerUser } from "../../api/auth.js";

document.querySelector("#app").innerHTML = `
  <header class="border-b border-line">
    <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
      <a href="../../" class="font-display text-2xl font-bold tracking-tight">bidly<span class="text-green">.</span></a>
      <div class="flex items-center gap-4">
        <a href="./login.html" class="w-32 text-center rounded-lg bg-white px-4 py-2.5 font-semibold text-black hover:bg-grey-hover border border-black">Log In</a>
        <a href="./signup.html" class="w-32 text-center rounded-lg bg-green px-4 py-2.5 font-semibold text-white hover:bg-green-hover ">Sign up</a>
      </div>
    </div>
  </header>
  <main class="mx-auto max-w-md px-4 py-12">
    <h1 class="font-display text-3xl font-bold">Join Bidly</h1>
    <p class="mt-1 text-muted font-sans">You start with 1,000 credits.</p>
    <form id="signup-form" class="mt-8 flex flex-col gap-5" novalidate>
      <p id="form-error" class="hidden rounded-lg border border-danger px-3 py-2 text-sm text-danger" role="alert"></p>
      <div class="flex flex-col gap-2">
        <label for="username" class="text-sm font-medium">Username</label>
        <input id="username" name="username" type="text" autocomplete="username" required
          class="bg-surface min-h-11 rounded-lg border border-control px-3 py-2 focus:border-green focus:outline-2 focus:outline-green" />
      </div>
      <div class="flex flex-col gap-2">
        <label for="email" class="text-sm font-medium">Email</label>
        <input id="email" name="email" type="email" autocomplete="email" required
          placeholder="you@stud.noroff.no"
          class="bg-surface min-h-11 rounded-lg border border-control px-3 py-2 focus:border-green focus:outline-2 focus:outline-green" />
      </div>
      <div class="flex flex-col gap-2">
        <label for="password" class="text-sm font-medium">Password</label>
        <input id="password" name="password" type="password" autocomplete="new-password" required minlength="8"
          class="bg-surface min-h-11 rounded-lg border border-control px-3 py-2 focus:border-green focus:outline-2 focus:outline-green" />
      </div>
      <div class="flex flex-col gap-2">
        <label for="avatar" class="text-sm font-medium">Avatar URL (optional)</label>
        <input id="avatar" name="avatar" type="url" autocomplete="url"
          placeholder="https://example.com/avatar.jpg"
          class="bg-surface min-h-11 rounded-lg border border-control px-3 py-2 focus:border-green focus:outline-2 focus:outline-green" />
      </div>
      <button type="submit" class="w-full min-h-12 rounded-lg bg-green font-semibold text-white hover:bg-green-hover disabled:opacity-50 cursor-pointer">
        Sign up
      </button>
      <p class="text-center text-sm text-muted">
        Already have an account? <a href="./login.html" class="font-semibold text-green underline">Log in</a>
      </p>
    </form>
  </main>
  ${footerHtml()}
  <div id="footer"></div>
`;

const form = document.querySelector("#signup-form");
const formError = document.querySelector("#form-error");

function showError(message) {
  formError.textContent = message;
  formError.classList.remove("hidden");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  formError.textContent = "";
  formError.classList.add("hidden");

  const formData = new FormData(form);
  const username = formData.get("username");
  const email = formData.get("email").trim().toLowerCase();
  const password = formData.get("password");
  const avatar = formData.get("avatar");

  if (!username) {
    showError("Username is required");
    return;
  } else if (username.length < 3) {
    showError("Username must be at least 3 characters long");
    return;
  }

  if (!email.endsWith("@stud.noroff.no")) {
    showError("Email must be a stud.noroff.no address");
    return;
  }

  if (!password) {
    showError("Password is required");
    return;
  } else if (
    password.length < 8 ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[a-z]/.test(password)
  ) {
    showError("Password must be at least 8 characters long");
    return;
  }

  const userData = {
    name: username,
    email,
    password,
    ...(avatar ? { avatar: { url: avatar } } : {}),
  };

  try {
    await registerUser(userData);
    window.location.href = "./login.html";
  } catch (error) {
    showError(
      error instanceof Error
        ? error.message
        : "Registration failed. Please try again.",
    );
  }
});
