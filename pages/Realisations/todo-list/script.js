const STORAGE_KEY = 'portfolio_todos_v1';

const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');

let todos = loadTodos();

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.text === 'string' &&
        typeof item.done === 'boolean'
    );
  } catch (error) {
    return [];
  }
}

function saveTodos() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    // Ignore storage quota / privacy mode errors
  }
}

function renderTodos() {
  todoList.innerHTML = '';

  if (todos.length === 0) {
    const emptyMessage = document.createElement('li');
    emptyMessage.className = 'empty-message';
    emptyMessage.textContent = 'Aucune tâche pour le moment. Ajoute-en une !';
    todoList.appendChild(emptyMessage);
    return;
  }

  todos.forEach((todo, index) => {
    const item = document.createElement('li');
    item.className = 'todo-item';

    const text = document.createElement('p');
    text.className = 'todo-text';
    text.textContent = todo.text;
    if (todo.done) {
      text.classList.add('completed');
    }

    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    const toggleButton = document.createElement('button');
    toggleButton.type = 'button';
    toggleButton.textContent = todo.done ? 'Annuler' : 'Terminé';
    toggleButton.addEventListener('click', () => toggleTodo(index));

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete';
    deleteButton.textContent = 'Supprimer';
    deleteButton.addEventListener('click', () => deleteTodo(index));

    actions.append(toggleButton, deleteButton);
    item.append(text, actions);
    todoList.appendChild(item);
  });
}

function addTodo(text) {
  todos.push({ text, done: false });
  saveTodos();
  renderTodos();
}

function toggleTodo(index) {
  todos[index].done = !todos[index].done;
  saveTodos();
  renderTodos();
}

function deleteTodo(index) {
  todos.splice(index, 1);
  saveTodos();
  renderTodos();
}

todoForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const text = todoInput.value.trim();
  if (!text) return;

  addTodo(text);
  todoInput.value = '';
  todoInput.focus();
});

renderTodos();
