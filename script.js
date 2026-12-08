const API = "http://localhost:8080/api/todos";
const table = document.getElementById("todoTable");
const msg = document.getElementById("message");
const modal = document.getElementById("editModal");
let editId = null;

function showMessage(text, type) {
  msg.textContent = text;
  msg.className = type;
  setTimeout(() => (msg.textContent = ""), 3000);
}

// GET: list load karo
async function loadTodos() {
  try {
    const res = await fetch(API);
    const todos = await res.json();
    table.innerHTML = "";
    todos.forEach(t => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${t.id}</td>
        <td>${t.title}</td>
        <td>${t.completed ? "Done" : "Pending"}</td>
        <td>
          <button class="edit-btn" data-id="${t.id}">✏️</button>
          <button class="delete-btn" data-id="${t.id}">🗑️</button>
        </td>`;
      table.appendChild(row);
    });
  } catch (e) {
    showMessage("Failed to load todos", "error");
  }
}

// POST: add todo (Day 34)
document.getElementById("todoForm").addEventListener("submit", async e => {
  e.preventDefault();
  const title = document.getElementById("title").value;
  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, completed: false })
    });
    if (!res.ok) throw new Error();
    e.target.reset();
    showMessage("Todo added successfully", "success");
    loadTodos();
  } catch {
    showMessage("Failed to add todo", "error");
  }
});

// Edit / Delete icons par click (event delegation)
table.addEventListener("click", async e => {
  const id = e.target.dataset.id;
  if (!id) return;

  if (e.target.classList.contains("delete-btn")) {
    if (!confirm("Delete this todo?")) return;
    try {
      const res = await fetch(`${API}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      showMessage("Todo deleted successfully", "success");
      loadTodos();
    } catch {
      showMessage("Failed to delete todo", "error");
    }
  }

  if (e.target.classList.contains("edit-btn")) {
    try {
      const res = await fetch(`${API}/${id}`);
      const t = await res.json();
      editId = id;
      document.getElementById("editTitle").value = t.title;
      document.getElementById("editCompleted").checked = t.completed;
      modal.style.display = "flex";
    } catch {
      showMessage("Failed to load todo", "error");
    }
  }
});

// PUT: save edit
document.getElementById("saveBtn").addEventListener("click", async () => {
  const title = document.getElementById("editTitle").value;
  const completed = document.getElementById("editCompleted").checked;
  try {
    const res = await fetch(`${API}/${editId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, completed })
    });
    if (!res.ok) throw new Error();
    modal.style.display = "none";
    showMessage("Todo updated successfully", "success");
    loadTodos();
  } catch {
    showMessage("Failed to update todo", "error");
  }
});

document.getElementById("cancelBtn").addEventListener("click", () => {
  modal.style.display = "none";
});

loadTodos();