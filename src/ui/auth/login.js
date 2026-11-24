import "../../style.css";
import { footerHtml } from "../../ui/footer.js";

import { loginUser, createApiKey } from "../../api/auth.js";
import { getProfile } from "../../api/clients.js";
import { loadApiKey, saveProfile } from "../../utils/storages.js";

document.querySelector("#app").innerHTML = `
  <header class="border-b border-line">
    <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
      <a href="../../" class="font-display text-2xl font-bold tracking-tight">bidly<span class="text-green">.</span></a>
      <div class="flex items-center gap-4">
      <a href="./login.html" class="rounded-lg w-32 text-center bg-white px-4 py-2.5 font-semibold text-black hover:bg-gray-hover border border-black">Log In</a>
        <a href="./signup.html" class=" rounded-lg w-32 text-center bg-green px-4 py-2.5 font-semibold text-white hover:bg-green-hover">Sign up</a>
      </div>
  </header>

  <main class="mx-auto max-w-md px-4 py-12">
    <h1 class="font-display font-display text-3xl font-bold">Welcome back</h1>
    <p class="font-sans mt-1 text-muted">Log in to bid and sell.</p>

    <form id="login-form" class="mt-8 flex flex-col gap-5" novalidate>
      <p id="form-error" class="hidden rounded-lg border border-danger px-3 py-2 text-sm text-danger" role="alert"></p>

      <div class="flex flex-col gap-2">
        <label for="email" class="text-sm font-medium">Email</label>
        <input id="email" name="email" type="email" autocomplete="email" required
          placeholder="you@stud.noroff.no"
          class="bg-surface min-h-11 rounded-lg border border-control px-3 py-2 focus:border-green focus:outline-2 focus:outline-green" />
      </div>

      <div class="flex flex-col gap-2">
        <label for="password" class="text-sm font-medium">Password</label>
        <input id="password" name="password" type="password" autocomplete="current-password" required minlength="8"
          class="bg-surface min-h-11 rounded-lg border border-control px-3 py-2 focus:border-green focus:outline-2 focus:outline-green" />
      </div>
      

      <button type="submit" class="w-full min-h-12 rounded-lg bg-green font-semibold text-white hover:bg-green-hover disabled:opacity-50 cursor-pointer">
        Log in
      </button>

      <p class="text-center text-sm text-muted">
        New here? <a href="./signup.html" class="font-semibold text-green underline">Create an account</a>
      </p>
      
    </form>
  </main>
  ${footerHtml()}
`;

const form = document.querySelector("#login-form");
const errorMessage = document.querySelector("#form-error");
const button = form.querySelector("button[type='submit']");

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.toggle("hidden", !message);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showError("");

  const formData = new FormData(form);
  const email = String(formData.get("email")).trim().toLowerCase();
  const password = String(formData.get("password"));

  if (!email.endsWith("@stud.noroff.no")) {
    return showError("Use your @stud.noroff.no email address.");
  }
  if (password.length < 8) {
    return showError("Password must be at least 8 characters.");
  }

  button.disabled = true;
  button.textContent = "Logging in…";

  try {
    const user = await loginUser({ email, password });

    if (!loadApiKey()) {
      await createApiKey();
    }

    const profile = await getProfile(user.name);
    saveProfile(profile);
    window.location.assign("../../");
  } catch (error) {
    showError(
      error instanceof Error
        ? error.message
        : "Wrong email or password. Please try again.",
    );
    button.disabled = false;
    button.textContent = "Log in";
  }
});
