// == Configuración de endpoints de Azure Functions ==
const API_BASE = window.location.origin.includes('localhost')
  ? 'http://localhost:7071/api'
  : '/api';

const $userIdInput = document.querySelector('#user-id');
const $btnSetId = document.querySelector('#btn-setid');
const $btnClearId = document.querySelector('#btn-clearid');
const $ident = document.querySelector('#ident');
const $who = document.querySelector('#who');
const $whoami = document.querySelector('#whoami');

const $taskForm = document.querySelector('#task-form');
const $taskInput = document.querySelector('#task-input');
const $taskList = document.querySelector('#task-list');
const $taskTpl = document.querySelector('#task-item-tpl');
const $showDone = document.querySelector('#show-done');
const $btnRefresh = document.querySelector('#btn-refresh');
const $newTaskSection = document.querySelector('#new-task');

let userId = localStorage.getItem('userId');

function renderIdentity() {
  if (userId) {
    $ident.classList.add('hidden');
    $who.classList.remove('hidden');
    $newTaskSection.classList.remove('hidden');
    $whoami.textContent = userId;
  } else {
    $ident.classList.remove('hidden');
    $who.classList.add('hidden');
    $newTaskSection.classList.add('hidden');
  }
}
renderIdentity();

$btnSetId.addEventListener('click', () => {
  const v = $userIdInput.value.trim();
  if (!v) return alert('Escribe tu correo o nombre');
  userId = v;
  localStorage.setItem('userId', userId);
  renderIdentity();
  loadTasks();
});

$btnClearId.addEventListener('click', () => {
  localStorage.removeItem('userId');
  userId = null;
  renderIdentity();
  $taskList.innerHTML = '';
});

$taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = $taskInput.value.trim();
  if (!title || !userId) return;

  const res = await fetch(`${API_BASE}/tasks-create`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, userId })
  });
  if (!res.ok) {
    const t = await res.text();
    return alert('Error al crear: ' + t);
  }
  $taskInput.value = '';
  loadTasks();
});

$btnRefresh.addEventListener('click', loadTasks);
$showDone.addEventListener('change', () => renderTasks(window.__tasks || []));

async function loadTasks() {
  if (!userId) return;
  const showDone = $showDone.checked;
  const url = new URL(`${API_BASE}/tasks-list`);
  url.searchParams.set('userId', userId);
  url.searchParams.set('showDone', showDone ? '1' : '0');
  const res = await fetch(url);
  const data = await res.json().catch(() => []);
  window.__tasks = Array.isArray(data) ? data : [];
  renderTasks(window.__tasks);
}

function renderTasks(tasks) {
  $taskList.innerHTML = '';
  const showDone = $showDone.checked;
  for (const t of tasks) {
    if (!showDone && t.isDone) continue;
    const li = $taskTpl.content.firstElementChild.cloneNode(true);
    li.dataset.id = t.id;
    if (t.isDone) li.classList.add('done');
    li.querySelector('.task-title').textContent = t.title;
    li.querySelector('.task-date').textContent = new Date(t.insertedAt).toLocaleString();
    const $check = li.querySelector('.task-check');
    $check.checked = t.isDone;
    $check.addEventListener('change', () => toggleDone(t.id, $check.checked));
    li.querySelector('.task-delete').addEventListener('click', () => removeTask(t.id));
    $taskList.appendChild(li);
  }
}

async function toggleDone(id, isDone) {
  const res = await fetch(`${API_BASE}/tasks-update?id=${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isDone, userId })
  });
  if (!res.ok) alert('No se pudo actualizar');
  loadTasks();
}

async function removeTask(id) {
  const yes = confirm('¿Eliminar esta tarea?');
  if (!yes) return;
  const res = await fetch(`${API_BASE}/tasks-delete?id=${encodeURIComponent(id)}&userId=${encodeURIComponent(userId)}`, {
    method: 'DELETE'
  });
  if (!res.ok) alert('No se pudo eliminar');
  loadTasks();
}

loadTasks();
