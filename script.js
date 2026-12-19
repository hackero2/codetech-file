// CaféShare — Supabase browser connection.
// Publishable keys are designed for client-side use. Never put a service_role/secret key here.
const SUPABASE_URL = "https://nkqouygzjxitqfwsjuwa.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_pRclkou-A4x2nVrt8_WPEQ_0J9l4b-Z";
const BUCKET_NAME = "cafeshare-files";
const MAX_FILE_BYTES = 50 * 1024 * 1024;

const $ = (id) => document.getElementById(id);
const fileInput = $("fileInput");
const uploadButton = $("uploadButton");
const message = $("message");
let selectedFile = null;
let supabaseClient = null;

function setMessage(text, type = "") {
  message.textContent = text;
  message.className = "message" + (type ? " " + type : "");
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1024 / 1024).toFixed(2) + " MB";
}

function chooseFile(file) {
  if (!file) return;
  if (file.size > MAX_FILE_BYTES) {
    selectedFile = null;
    $("selectedFile").classList.add("hidden");
    uploadButton.disabled = true;
    setMessage("File is larger than 50 MB. Please choose a smaller file.", "error");
    return;
  }
  selectedFile = file;
  $("fileName").textContent = file.name;
  $("fileSize").textContent = formatBytes(file.size);
  $("selectedFile").classList.remove("hidden");
  uploadButton.disabled = false;
  setMessage("Ready to upload.");
}

fileInput.addEventListener("change", () => chooseFile(fileInput.files[0]));
$("clearFile").addEventListener("click", () => {
  selectedFile = null;
  fileInput.value = "";
  $("selectedFile").classList.add("hidden");
  uploadButton.disabled = true;
  setMessage("Choose a file to get started.");
});

const dropzone = $("dropzone");
dropzone.addEventListener("dragover", (event) => {
  event.preventDefault();
  dropzone.classList.add("dragover");
});
dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
dropzone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropzone.classList.remove("dragover");
  chooseFile(event.dataTransfer.files[0]);
});

function getClient() {
  if (!window.supabase || !window.supabase.createClient) {
    throw new Error("Hindi ma-load ang Supabase library. Kailangan ng internet connection.");
  }
  if (SUPABASE_PUBLISHABLE_KEY === "PASTE_YOUR_PUBLISHABLE_KEY_HERE") {
    throw new Error("Ilagay muna ang Supabase Publishable Key sa script.js.");
  }
  if (!supabaseClient) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  }
  return supabaseClient;
}

uploadButton.addEventListener("click", async () => {
  if (!selectedFile) return;
  uploadButton.disabled = true;
  $("progressArea").classList.remove("hidden");
  $("progressBar").style.width = "12%";
  $("progressText").textContent = "Connecting";
  $("statusText").textContent = "Uploading…";
  setMessage("Please keep this page open while uploading.");

  try {
    const client = getClient();
    const safeName = selectedFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const uniquePath = crypto.randomUUID() + "/" + safeName;
    $("progressBar").style.width = "35%";
    $("progressText").textContent = "Sending file";

    const { data, error } = await client.storage
      .from(BUCKET_NAME)
      .upload(uniquePath, selectedFile, {
        cacheControl: "3600",
        upsert: false,
        contentType: selectedFile.type || "application/octet-stream"
      });

    if (error) throw error;
    $("progressBar").style.width = "100%";
    $("progressText").textContent = "Complete";
    $("statusText").textContent = "Upload complete";
    setMessage("Na-upload na ang file sa private storage. Sa susunod na step natin idaragdag ang ligtas na share/download link.", "success");
    console.log("Uploaded storage path:", data.path);
  } catch (error) {
    console.error(error);
    $("progressBar").style.width = "0%";
    $("progressText").textContent = "Not complete";
    $("statusText").textContent = "Upload failed";
    setMessage(error.message || "May error sa upload. Tingnan ang Supabase settings at policy.", "error");
  } finally {
    uploadButton.disabled = !selectedFile;
  }
});
