// Initialize Supabase client
const client = supabase.createClient(
  "https://brybzdaqbvqdqpdxattl.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJyeWJ6ZGFxYnZxZHFwZHhhdHRsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwMTAyOTMsImV4cCI6MjA4MjU4NjI5M30.JdAB7cz1JYbsSqtwnpFaZGwMaYwgUaiNqIxYZ2RMhfg"
);

// HTML elements
const authSection = document.getElementById("auth-section");
const dashboard = document.getElementById("dashboard");

const signupBtn = document.getElementById("signup-btn");
const loginBtn = document.getElementById("login-btn");
const logoutBtn = document.getElementById("logout-btn");

const messageInput = document.getElementById("message-input");
const saveMessageBtn = document.getElementById("save-message-btn");
const messagesList = document.getElementById("messages-list");

// --- AUTH STATE LISTENER ---
client.auth.onAuthStateChange((event, session) => {
  if (session) {
    showDashboard();
    loadMessages();
  } else {
    showAuth();
  }
});

// --- UI FUNCTIONS ---
function showDashboard() {
  authSection.style.display = "none";
  dashboard.style.display = "block";
}

function showAuth() {
  dashboard.style.display = "none";
  authSection.style.display = "block";
}

// --- SIGN UP ---
signupBtn.onclick = async () => {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const { error } = await client.auth.signUp({
    email,
    password
  });

  if (error) alert(error.message);
  else alert("Signup successful! Check your email.");
};

// --- LOGIN ---
loginBtn.onclick = async () => {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const { error } = await client.auth.signInWithPassword({
    email,
    password
  });

  if (error) alert(error.message);
};

// --- LOGOUT ---
logoutBtn.onclick = async () => {
  await client.auth.signOut();
};

// --- SAVE MESSAGE ---
saveMessageBtn.onclick = async () => {
  const content = messageInput.value;

  const {
    data: { user }
  } = await client.auth.getUser();

  const { error } = await client
    .from("messages")
    .insert([{ content, user_id: user.id }]);

  if (error) alert(error.message);
  else {
    messageInput.value = "";
    loadMessages();
  }
};

// --- LOAD MESSAGES ---
async function loadMessages() {
  const {
    data: { user }
  } = await client.auth.getUser();

  const { data, error } = await client
    .from("messages")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    messagesList.innerHTML = "Error loading messages.";
    return;
  }

  messagesList.innerHTML = data
    .map(m => `<p>${m.content}</p>`)
    .join("");
}
