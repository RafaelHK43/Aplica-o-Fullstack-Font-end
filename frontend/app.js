const API_URL = 'https://aplica-o-fullstack-back-end.onrender.comw'; // URL atualizada

const form = document.getElementById('entry-form');
const bookId = document.getElementById('entry-id'); // Mantive o ID do HTML para não quebrar seu seletor
const title = document.getElementById('title');
const author = document.getElementById('description'); // Mapeado para o campo 'author' no back-end
const isbn = document.getElementById('happenedAt'); // Reutilizando o campo para o ISBN
const entriesList = document.getElementById('entries-list');
const message = document.getElementById('message');
const cancelEdit = document.getElementById('cancel-edit');
const formTitle = document.getElementById('form-title');
const reloadBtn = document.getElementById('reload-btn');

function showMessage(text) {
  message.textContent = text;
}

function clearForm() {
  form.reset();
  bookId.value = '';
  formTitle.textContent = 'Novo Livro';
  cancelEdit.classList.add('hidden');
}

async function loadBooks() {
  const response = await fetch(API_URL);
  const books = await response.json();

  if (!books.length) {
    entriesList.innerHTML = '<p>Nenhum livro no acervo.</p>';
    return;
  }

  entriesList.innerHTML = books.map(book => `
    <div class="entry-item">
      <h3>${book.title}</h3>
      <p><strong>Autor:</strong> ${book.author}</p>
      <p><strong>ISBN:</strong> ${book.isbn || 'N/A'}</p>
      <div class="entry-buttons">
        <button onclick="editBook('${book._id}')">Editar</button>
        <button onclick="deleteBook('${book._id}')">Excluir</button>
      </div>
    </div>
  `).join('');
}

async function saveBook(data) {
  const id = bookId.value;
  const url = id ? `${API_URL}/${id}` : API_URL;
  const method = id ? 'PUT' : 'POST';

  await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
}

window.editBook = async function (id) {
  const response = await fetch(`${API_URL}/${id}`);
  const book = await response.json();

  bookId.value = book._id;
  title.value = book.title;
  author.value = book.author;
  isbn.value = book.isbn || '';

  formTitle.textContent = 'Editar Livro';
  cancelEdit.classList.remove('hidden');
  showMessage('Editando informações do livro.');
};

window.deleteBook = async function (id) {
  if (!confirm('Deseja remover este livro do acervo?')) return;

  await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
  showMessage('Livro removido.');
  loadBooks();
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = {
    title: title.value,
    author: author.value,
    isbn: isbn.value
  };

  await saveBook(data);
  showMessage(bookId.value ? 'Livro atualizado.' : 'Livro cadastrado com sucesso!');
  clearForm();
  loadBooks();
});

cancelEdit.addEventListener('click', () => {
  clearForm();
  showMessage('Edição cancelada.');
});

reloadBtn.addEventListener('click', loadBooks);

// Service Worker (Mantido conforme original)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('./service-worker.js');
      console.log('Service Worker registrado com sucesso.');
    } catch (error) {
      console.log('Erro ao registrar Service Worker:', error);
    }
  });
}

clearForm();
loadBooks();