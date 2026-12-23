/* A UNIVERSE site settings
   1) Set CONTACT_EMAIL to the email address that should receive contact messages.
   2) For public cloud file sharing, create a Supabase project and follow README.md.
*/
const CONTACT_EMAIL = "replace-with-your-email@example.com";
const SUPABASE_URL = ""; // Example: https://your-project.supabase.co
const SUPABASE_ANON_KEY = ""; // Public anon/publishable key only. Never put a service-role key here.
const STORAGE_BUCKET = "public-resources";
const MAX_FILE_BYTES = 20 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ["pdf","doc","docx","ppt","pptx","txt","jpg","jpeg","png","zip"];

const $ = (selector) => document.querySelector(selector);
const fileInput = $("#file-input");
let selectedFile = null;
let supabaseClient = null;

$("#year").textContent = new Date().getFullYear();

const menuToggle = $(".menu-toggle");
const nav = $(".nav");
menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.textContent = open ? "✕" : "☰";
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.textContent = "☰";
}));

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

function setStatus(message, type = "info") {
  const el = $("#upload-message");
  el.textContent = message;
  el.style.color = type === "error" ? "#c33b5a" : type === "success" ? "#218653" : "#6b50c9";
}
function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
function getExt(name) { return (name.split(".").pop() || "").toLowerCase(); }
function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function fileIcon(ext) {
  if (ext === "pdf") return "PDF";
  if (["jpg","jpeg","png"].includes(ext)) return "IMG";
  if (["ppt","pptx"].includes(ext)) return "PPT";
  if (["doc","docx"].includes(ext)) return "DOC";
  return ext.toUpperCase().slice(0, 4) || "FILE";
}
function makeResourceRow(resource) {
  const row = document.createElement("div");
  row.className = "resource-row";
  const ext = getExt(resource.name || resource.title || "file");
  const size = resource.size ? formatBytes(resource.size) : "Shared resource";
  row.innerHTML = `<span class="file-type">${escapeHTML(fileIcon(ext))}</span>
    <div class="resource-row-main"><b>${escapeHTML(resource.title || resource.name || "Untitled resource")}</b><small>${escapeHTML(size)}</small></div>
    <a href="${escapeHTML(resource.url)}" target="_blank" rel="noopener noreferrer">Open ↗</a>`;
  return row;
}
function renderResources(resources) {
  const list = $("#resource-list");
  list.replaceChildren();
  $("#resource-count").textContent = `${resources.length} ${resources.length === 1 ? "file" : "files"}`;
  if (!resources.length) {
    list.innerHTML = '<div class="empty-library"><span>✧</span><p>No shared resources yet. Be the first to add one!</p></div>';
    return;
  }
  resources.forEach(item => list.appendChild(makeResourceRow(item)));
}
function getLocalResources() {
  try { return JSON.parse(localStorage.getItem("au-local-resources") || "[]"); } catch { return []; }
}
function renderLocalResources() {
  const list = $("#resource-list");
  list.replaceChildren();
  const resources = getLocalResources();
  $("#resource-count").textContent = `${resources.length} local ${resources.length === 1 ? "file" : "files"}`;
  if (!resources.length) {
    list.innerHTML = '<div class="empty-library"><span>✧</span><p>No local previews yet. Configure cloud storage to share files with everyone.</p></div>';
    return;
  }
  resources.forEach(item => list.appendChild(makeResourceRow(item)));
}
async function initStorage() {
  const configured = SUPABASE_URL.startsWith("https://") && SUPABASE_ANON_KEY.length > 20 && window.supabase;
  if (!configured) {
    $("#storage-status").textContent = "Demo mode";
    $("#upload-help").textContent = "Cloud sharing is not connected yet. Uploads below are previews in this browser only; follow README.md to enable public sharing for everyone.";
    renderLocalResources();
    return;
  }
  try {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data, error } = await supabaseClient.storage.from(STORAGE_BUCKET).list("", { limit: 100, sortBy: { column: "created_at", order: "desc" } });
    if (error) throw error;
    $("#storage-status").textContent = "Cloud connected";
    $("#upload-help").textContent = "Files uploaded here are stored in the public resource bucket and can be opened by anyone with this website.";
    const resources = (data || []).filter(x => x.name && !x.name.startsWith(".")).map(x => {
      const { data: urlData } = supabaseClient.storage.from(STORAGE_BUCKET).getPublicUrl(x.name);
      return { name: x.name, title: x.name.replace(/^\d+-/, ""), size: x.metadata?.size || 0, url: urlData.publicUrl };
    });
    renderResources(resources);
  } catch (error) {
    $("#storage-status").textContent = "Setup needed";
    $("#upload-help").textContent = "Cloud storage settings are present, but the bucket or access rules may need setup. See README.md.";
    setStatus("Could not connect to cloud storage: " + (error.message || "check configuration"), "error");
    renderLocalResources();
  }
}
fileInput.addEventListener("change", () => {
  selectedFile = fileInput.files?.[0] || null;
  const box = $("#selected-file");
  if (!selectedFile) { box.hidden = true; return; }
  box.hidden = false;
  box.textContent = `Selected: ${selectedFile.name} · ${formatBytes(selectedFile.size)}`;
  setStatus("");
});
const dropzone = $("#dropzone");
dropzone.addEventListener("dragover", e => { e.preventDefault(); dropzone.classList.add("dragging"); });
dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragging"));
dropzone.addEventListener("drop", e => {
  e.preventDefault(); dropzone.classList.remove("dragging");
  const file = e.dataTransfer.files?.[0];
  if (!file) return;
  const transfer = new DataTransfer(); transfer.items.add(file); fileInput.files = transfer.files;
  fileInput.dispatchEvent(new Event("change"));
});
$("#upload-button").addEventListener("click", async () => {
  if (!selectedFile) { setStatus("Choose a file first.", "error"); return; }
  if (selectedFile.size > MAX_FILE_BYTES) { setStatus("This file is over the 20 MB limit.", "error"); return; }
  const ext = getExt(selectedFile.name);
  if (!ALLOWED_EXTENSIONS.includes(ext)) { setStatus("That file type is not supported.", "error"); return; }
  const title = $("#resource-title").value.trim() || selectedFile.name;
  const button = $("#upload-button");
  button.disabled = true; button.textContent = "Working…";
  try {
    if (supabaseClient) {
      const safeName = selectedFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${Date.now()}-${safeName}`;
      const { error } = await supabaseClient.storage.from(STORAGE_BUCKET).upload(path, selectedFile, { upsert: false, contentType: selectedFile.type || "application/octet-stream" });
      if (error) throw error;
      setStatus("Uploaded! Refreshing the public resource library…", "success");
      await initStorage();
      setStatus("Upload complete. The file is now available in the public library.", "success");
    } else {
      // Demo preview only: this URL and file are local to this browser and are NOT shared with other visitors.
      const url = URL.createObjectURL(selectedFile);
      const resources = getLocalResources();
      resources.unshift({ title, name: selectedFile.name, size: selectedFile.size, url });
      // Keep only the latest preview in memory/local browser. Blob URLs won't persist across browser restarts.
      renderResources(resources);
      setStatus("Local preview created. Other visitors cannot see this file until cloud storage is configured (see README.md).", "info");
    }
    $("#resource-title").value = "";
    fileInput.value = ""; selectedFile = null; $("#selected-file").hidden = true;
  } catch (error) {
    setStatus("Upload failed: " + (error.message || "please check your storage settings"), "error");
  } finally {
    button.disabled = false; button.textContent = "Upload resource ↗";
  }
});
$("#contact-form").addEventListener("submit", e => {
  e.preventDefault();
  if (!CONTACT_EMAIL || CONTACT_EMAIL.includes("replace-with-your-email")) {
    $("#contact-status").textContent = "To activate contact, replace CONTACT_EMAIL in script.js with your email address, then publish the updated file.";
    return;
  }
  const name = $("#contact-name").value.trim();
  const email = $("#contact-email").value.trim();
  const message = $("#contact-message").value.trim();
  const subject = encodeURIComponent(`A UNIVERSE website message from ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nReply email: ${email}\n\n${message}`);
  $("#contact-status").textContent = "Opening your email app. Review the message and press Send to deliver it.";
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
});
initStorage();
