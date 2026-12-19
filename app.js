(() => {
  const url = window.SUPABASE_URL;
  const key = window.SUPABASE_PUBLISHABLE_KEY;
  const authPanel = document.getElementById("authPanel");
  const appPanel = document.getElementById("appPanel");
  const msg = document.getElementById("authMessage");
  const loginForm = document.getElementById("loginForm");
  const langBtn = document.getElementById("langBtn");
  let language = "en";

  if (!window.supabase || !url || !key || key.includes("PASTE_YOUR")) {
    msg.textContent = "Setup required: add your Supabase publishable key in config.js.";
    return;
  }
  const client = window.supabase.createClient(url, key);

  function showMessage(text, error = false) {
    msg.textContent = text;
    msg.className = error ? "message error" : "message";
  }

  async function showSession(session) {
    if (!session) {
      authPanel.classList.remove("hidden");
      appPanel.classList.add("hidden");
      return;
    }
    authPanel.classList.add("hidden");
    appPanel.classList.remove("hidden");
    document.getElementById("userEmail").textContent = session.user.email || "";
    document.getElementById("welcomeTitle").textContent = language === "ar" ? "مرحباً بك" : "Welcome";
    const { data, error } = await client.from("profiles")
      .select("full_name, role").eq("id", session.user.id).maybeSingle();
    if (error) {
      document.getElementById("userRole").textContent = "Profile not available";
      console.error(error);
      return;
    }
    document.getElementById("welcomeTitle").textContent =
      data?.full_name || (language === "ar" ? "مرحباً بك" : "Welcome");
    document.getElementById("userRole").textContent = data?.role || "No role assigned";
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const button = loginForm.querySelector("button");
    button.disabled = true;
    showMessage("Signing in…");
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    button.disabled = false;
    if (error) return showMessage(error.message, true);
    showMessage("Login successful.");
    await showSession(data.session);
  });

  document.getElementById("logoutBtn").addEventListener("click", async () => {
    const { error } = await client.auth.signOut();
    if (error) return alert(error.message);
    await showSession(null);
  });

  langBtn.addEventListener("click", () => {
    language = language === "en" ? "ar" : "en";
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-en]").forEach(el => {
      el.textContent = el.dataset[language];
    });
    langBtn.textContent = language === "ar" ? "English" : "العربية";
  });

  client.auth.onAuthStateChange((_event, session) => showSession(session));
  client.auth.getSession().then(({ data }) => showSession(data.session));
})();
