// 1. Переключение тёмной и светлой темы
const themeToggleBtn = document.getElementById('theme-toggle');
const body = document.body;

if (localStorage.getItem('theme') === 'dark') {
  body.classList.add('dark-theme');
  themeToggleBtn.textContent = '☀️ Светлая тема';
}

themeToggleBtn.addEventListener('click', () => {
  body.classList.toggle('dark-theme');
  const isDark = body.classList.contains('dark-theme');
  themeToggleBtn.textContent = isDark ? '☀️ Светлая тема' : '🌙 Темная тема';
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

// 2. Фильтрация карточек по категориям
const filterBtns = document.querySelectorAll('.filter-btn');
const cards = document.querySelectorAll('.card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const category = btn.dataset.filter;

    cards.forEach(card => {
      if (category === 'all' || card.dataset.category === category) {
        card.classList.remove('hidden');
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// 3. Модальное окно заявки
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modal-title');
const commentField = document.getElementById('client-comment');
const repairBtn = document.getElementById('repair-btn');
const closeModalBtn = document.getElementById('close-modal');
const cardBtns = document.querySelectorAll('.card-btn');
const requestForm = document.getElementById('request-form');
const successMsg = document.getElementById('form-success');
const errorMsg = document.getElementById('form-error');
const submitBtn = document.getElementById('submit-btn');

// Автоматически задаём id и name полям без них
requestForm.querySelectorAll('input, textarea, select').forEach((field, index) => {
  if (!field.id) {
    field.id = `request-field-${index + 1}`;
  }
  if (!field.name) {
    if (field.type === 'tel') {
      field.name = 'phone';
    } else if (field.type === 'email') {
      field.name = 'email';
    } else if (field.tagName === 'TEXTAREA') {
      field.name = 'message';
    } else {
      field.name = 'name';
    }
  }
});

function openModal(title, defaultComment = '') {
  modalTitle.textContent = title;
  commentField.value = defaultComment;
  successMsg.classList.add('hidden');
  errorMsg.classList.add('hidden');
  requestForm.classList.remove('hidden');
  modal.classList.remove('hidden');
}

repairBtn.addEventListener('click', () => {
  openModal('Заявка на ремонт', 'Требуется диагностика / ремонт: ');
});

cardBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const itemName = btn.dataset.item;
    openModal(`Заказ: ${itemName}`, `Интересует категория «${itemName}».`);
  });
});

closeModalBtn.addEventListener('click', () => modal.classList.add('hidden'));
modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.classList.add('hidden');
});

// 4. Отправка формы на почту через Web3Forms (JSON)
const WEB3FORMS_URL = 'https://' + 'api' + '.' + 'web3forms' + '.' + 'com' + '/' + 'submit';

requestForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const originalBtnText = submitBtn.textContent;
  submitBtn.textContent = 'Отправка...';
  submitBtn.disabled = true;
  errorMsg.classList.add('hidden');

  const formData = new FormData(requestForm);
  const payload = Object.fromEntries(formData);
  payload.access_key = 'c3814666-abe3-43a7-8b29-f8320f994491';
  payload.subject = modalTitle.textContent || 'Новая заявка с сайта ТехноМир';
  payload.from_name = 'ТехноМир';

  if (commentField && !payload.message) {
    payload.message = commentField.value.trim();
  }

  try {
    const response = await fetch(WEB3FORMS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const rawText = await response.text();
    let result = {};
    try {
      result = JSON.parse(rawText);
    } catch {
      result = { message: rawText };
    }

    if (response.ok && result.success) {
      requestForm.classList.add('hidden');
      successMsg.classList.remove('hidden');

      setTimeout(() => {
        modal.classList.add('hidden');
        requestForm.reset();
        requestForm.classList.remove('hidden');
        successMsg.classList.add('hidden');
      }, 2500);
    } else {
      console.error('Web3Forms error:', response.status, result);
      errorMsg.textContent = `❌ Код ${response.status}: ${result.message || result.error || 'Ошибка отправки'}`;
      errorMsg.classList.remove('hidden');
    }
  } catch (error) {
    console.error('Network error:', error);
    errorMsg.textContent = `❌ Ошибка сети: ${error.message}`;
    errorMsg.classList.remove('hidden');
  } finally {
    submitBtn.textContent = originalBtnText;
    submitBtn.disabled = false;
  }
});
