// --- Estado inicial ---
let currentListId = null;
let draggedItem = null;
let editingTaskId = null;
let editingListId = null;
let sidebarCollapsed = false;

// --- URL base de la API ---
const API_BASE = 'http://localhost/tasks/api';

// --- Referencias DOM ---
const taskList = document.getElementById('taskList');
const addTaskBtn = document.querySelector('.add-task-btn');
const searchInput = document.querySelector('.search-bar input');
const sidebarNav = document.getElementById('sidebarListContainer');
const newListBtn = document.querySelector('.new-list-btn');
const mainHeader = document.querySelector('.page-title');
const tasksTitle = document.getElementById('tasksTitle');
const pendingCount = document.getElementById('pendingCount');
const completedCount = document.getElementById('completedCount');
const menuIcon = document.querySelector('.menu-icon');

// Modales y botones
const modal = document.getElementById('newListModal');
const listNameInput = document.getElementById('listNameInput');
const hasSublistsCheckbox = document.getElementById('hasSublistsCheckbox');
const cancelBtn = document.getElementById('cancelBtn');
const createBtn = document.getElementById('createBtn');
const closeNewListModal = document.getElementById('closeNewListModal');

const newTaskModal = document.getElementById('newTaskModal');
const taskNameInput = document.getElementById('taskNameInput');
const cancelTaskBtn = document.getElementById('cancelTaskBtn');
const addTaskConfirmBtn = document.getElementById('addTaskConfirmBtn');
const closeNewTaskModal = document.getElementById('closeNewTaskModal');

const editTaskModal = document.getElementById('editTaskModal');
const editTaskInput = document.getElementById('editTaskInput');
const cancelEditTaskBtn = document.getElementById('cancelEditTaskBtn');
const saveEditTaskBtn = document.getElementById('saveEditTaskBtn');
const closeEditTaskModal = document.getElementById('closeEditTaskModal');

const editListModal = document.getElementById('editListModal');
const editListInput = document.getElementById('editListInput');
const cancelEditListBtn = document.getElementById('cancelEditListBtn');
const saveEditListBtn = document.getElementById('saveEditListBtn');
const closeEditListModal = document.getElementById('closeEditListModal');

const settingsModal = document.getElementById('settingsModal');
const cancelSettingsBtn = document.getElementById('cancelSettingsBtn');
const saveSettingsBtn = document.getElementById('saveSettingsBtn');
const closeSettingsModal = document.getElementById('closeSettingsModal');

const contextMenu = document.getElementById('listContextMenu');
const editListOption = document.getElementById('editListOption');
const deleteListOption = document.getElementById('deleteListOption');

const backgroundOptions = document.getElementById('backgroundOptions');
const fontSelect = document.getElementById('fontSelect');

// --- Variables globales ---
let lists = [];

// --- Función genérica para llamadas API ---
async function apiRequest(url, options = {}) {
    const config = {
        headers: { 'Content-Type': 'application/json' },
        ...options
    };
    
    try {
        const res = await fetch(url, config);
        let data;
        const contentType = res.headers.get('content-type');
        
        if (contentType && contentType.includes('application/json')) {
            data = await res.json();
        } else {
            data = await res.text();
        }
        
        if (!res.ok) {
            throw new Error(data.error || 'Error en la solicitud');
        }
        
        return data;
    } catch (err) {
        console.error('Error en API request:', err);
        throw new Error('Error de red o servidor: ' + err.message);
    }
}

// --- Cargar todas las listas ---
async function loadLists() {
    try {
        const response = await apiRequest(`${API_BASE}/lists.php`);
        lists = Array.isArray(response) ? response : [];
        renderSidebar(lists);
    } catch (err) {
        Swal.fire({ 
            icon: 'error', 
            title: 'Error al cargar listas', 
            text: err.message,
            confirmButtonColor: '#10b981'
        });
    }
}

// --- Cargar tareas de una lista específica ---
async function loadTasks(listId) {
    if (!listId) return;
    
    try {
        const tasks = await apiRequest(`${API_BASE}/tasks.php?list_id=${encodeURIComponent(listId)}`);
        renderTasks(tasks);
    } catch (err) {
        Swal.fire({ 
            icon: 'error', 
            title: 'Error al cargar tareas', 
            text: err.message,
            confirmButtonColor: '#10b981'
        });
    }
}

// --- Renderizar barra lateral ---
function renderSidebar(listsToRender) {
    sidebarNav.innerHTML = '';
    
    listsToRender.forEach(list => {
        const li = document.createElement('li');
        li.dataset.id = list.id;
        if (list.id === currentListId) li.classList.add('active');
        
        // Nombre + flecha
        const nameSpan = document.createElement('span');
        nameSpan.textContent = list.name;
        li.appendChild(nameSpan);
        
        // Flecha de expansión (solo si tiene sublistas)
        if (list.has_sublists) {
            const expandIcon = document.createElement('span');
            expandIcon.className = 'expand-icon';
            expandIcon.textContent = '▼';
            li.appendChild(expandIcon);
            
            // Dropdown de sublistas
            const dropdown = document.createElement('div');
            dropdown.className = 'sublist-dropdown';
            
            // Sublistas existentes
            if (list.sublists && list.sublists.length > 0) {
                list.sublists.forEach(sub => {
                    const subItem = document.createElement('div');
                    subItem.className = 'sublist-item';
                    subItem.dataset.id = sub.id;
                    subItem.textContent = sub.name;
                    subItem.addEventListener('click', (e) => {
                        e.stopPropagation();
                        switchToList(sub.id);
                    });
                    dropdown.appendChild(subItem);
                });
            }
            
            // Botón "+ Añadir sublista"
            const addBtn = document.createElement('div');
            addBtn.className = 'add-sublist-btn';
            addBtn.textContent = 'Añadir sublista';
            addBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                openAddSublistModal(list.id);
            });
            dropdown.appendChild(addBtn);
            
            li.appendChild(dropdown);
            
            // Toggle expand/collapse solo en nombre o flecha
            li.addEventListener('click', (e) => {
                if (e.target === nameSpan || e.target === expandIcon) {
                    li.classList.toggle('expanded');
                }
            });
        } else {
            // Si no tiene sublistas, clic cambia de lista
            li.addEventListener('click', () => switchToList(list.id));
        }
        
        // Menú contextual (⋮) — ¡siempre visible!
        const dots = document.createElement('span');
        dots.className = 'menu-dots';
        dots.textContent = '⋮';
        dots.addEventListener('click', (e) => {
            e.stopPropagation();
            showContextMenu(list.id, e.clientX, e.clientY);
        });
        li.appendChild(dots);
        
        sidebarNav.appendChild(li);
    });
    
    if (listsToRender.length === 0) {
        taskList.innerHTML = '<li style="text-align:center; padding:40px 20px; color:#fff; font-size:1.1rem;">No hay listas. Crea una nueva para empezar.</li>';
        mainHeader.textContent = 'TaskMaster Pro';
        tasksTitle.textContent = 'Bienvenido';
    }
}

// --- Abrir modal para añadir sublista ---
async function openAddSublistModal(parentId) {
    const { value: name } = await Swal.fire({
        title: '📝 Nombre de la sublista',
        input: 'text',
        inputAttributes: { 
            maxlength: 30,
            placeholder: 'Ej: Tareas importantes...'
        },
        showCancelButton: true,
        confirmButtonText: 'Crear Sublista',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#10b981',
        cancelButtonColor: '#64748b',
        reverseButtons: true
    });
    
    if (name && name.trim()) {
        try {
            await apiRequest(`${API_BASE}/lists.php`, {
                method: 'POST',
                body: JSON.stringify({ name: name.trim(), parent_id: parentId })
            });
            await loadLists();
            Swal.fire({ 
                icon: 'success', 
                title: '¡Sublista creada!', 
                timer: 1500, 
                showConfirmButton: false,
                toast: true,
                position: 'top-end'
            });
        } catch (err) {
            Swal.fire({ 
                icon: 'error', 
                title: 'Error al crear sublista', 
                text: err.message,
                confirmButtonColor: '#10b981'
            });
        }
    }
}

// --- Mensaje inteligente por fechas ---
function getTaskDateMessage(startDateStr, dueDateStr) {
    if (!dueDateStr) return '';
    
    const now = new Date();
    const start = startDateStr ? new Date(startDateStr) : null;
    const due = new Date(dueDateStr);
    const diffDue = due - now;
    const daysUntilDue = Math.ceil(diffDue / (1000 * 60 * 60 * 24));
    
    // Aún no empieza
    if (start && start > now) {
        const daysUntilStart = Math.ceil((start - now) / (1000 * 60 * 60 * 24));
        return `⏳ Faltan ${daysUntilStart} día${daysUntilStart !== 1 ? 's' : ''}`;
    }
    
    // En progreso
    if (daysUntilDue > 0) {
        return `📅 ${daysUntilDue} día${daysUntilDue !== 1 ? 's' : ''} restante${daysUntilDue !== 1 ? 's' : ''}`;
    }
    
    // Vencida
    const daysOverdue = Math.abs(daysUntilDue);
    if (daysOverdue === 0) return '❗ Vence hoy';
    return `❗ Vencida hace ${daysOverdue} día${daysOverdue !== 1 ? 's' : ''}`;
}

// --- Renderizar tareas ---
function renderTasks(tasks) {
    const query = searchInput.value.toLowerCase().trim();
    let tasksToShow = tasks.filter(task => !query || task.text.toLowerCase().includes(query));
    
    // Actualizar estadísticas
    const pending = tasksToShow.filter(t => !t.completed).length;
    const completed = tasksToShow.filter(t => t.completed).length;
    pendingCount.textContent = pending;
    completedCount.textContent = completed;
    
    // Ordenar por fecha de vencimiento (más próximas primero)
    tasksToShow.sort((a, b) => {
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date) - new Date(b.due_date);
    });
    
    taskList.innerHTML = '';
    
    if (tasksToShow.length === 0) {
        taskList.innerHTML = `
            <li style="text-align:center; padding:40px 20px; color:#94a3b8; font-size:1.1rem;">
                ${query ? 'No se encontraron tareas' : 'No hay tareas en esta lista'}
                <div style="margin-top:10px; font-size:0.9rem; color:#64748b;">
                    ${query ? 'Prueba con otra búsqueda' : 'Haz clic en ➕ para agregar una tarea'}
                </div>
            </li>
        `;
    } else {
        tasksToShow.forEach(task => {
            const li = document.createElement('li');
            li.className = 'task-item' + (task.completed ? ' completed-task' : '');
            li.draggable = true;
            li.dataset.id = task.id;
            
            const checkbox = document.createElement('div');
            checkbox.className = 'task-checkbox' + (task.completed ? ' checked' : '');
            checkbox.addEventListener('click', (e) => {
                e.stopPropagation();
                const currentlyChecked = checkbox.classList.contains('checked');
                toggleComplete(task.id, !currentlyChecked);
            });
            
            const textSpan = document.createElement('span');
            textSpan.textContent = task.text;
            
            const dateInfo = document.createElement('span');
            dateInfo.className = 'date-info';
            dateInfo.textContent = getTaskDateMessage(task.start_date, task.due_date);
            
            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'task-actions';
            
            const editBtn = document.createElement('button');
            editBtn.innerHTML = '✏️';
            editBtn.title = 'Editar tarea';
            editBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                openEditTaskModal(task.id, task.text);
            });
            
            const deleteBtn = document.createElement('button');
            deleteBtn.innerHTML = '🗑️';
            deleteBtn.title = 'Eliminar tarea';
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                Swal.fire({
                    title: '¿Eliminar tarea?',
                    text: "¡Esta acción no se puede deshacer!",
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonText: 'Sí, eliminar',
                    cancelButtonText: 'Cancelar',
                    reverseButtons: true,
                    confirmButtonColor: '#ef4444',
                    cancelButtonColor: '#64748b'
                }).then((result) => {
                    if (result.isConfirmed) deleteTaskConfirmed(task.id);
                });
            });
            
            actionsDiv.appendChild(editBtn);
            actionsDiv.appendChild(deleteBtn);
            
            li.appendChild(checkbox);
            li.appendChild(textSpan);
            li.appendChild(dateInfo);
            li.appendChild(actionsDiv);
            
            li.addEventListener('dragstart', handleDragStart);
            li.addEventListener('dragend', handleDragEnd);
            
            taskList.appendChild(li);
        });
    }
}

// --- Cambiar lista activa ---
function switchToList(listId) {
    currentListId = listId;
    renderSidebar(lists);
    loadTasks(listId);
    
    const allLists = [...lists, ...lists.flatMap(l => l.sublists || [])];
    const list = allLists.find(l => l.id === listId);
    
    if (list) {
        mainHeader.textContent = list.name;
        tasksTitle.textContent = list.name;
    }
}

// --- Marcar/desmarcar tarea ---
async function toggleComplete(taskId, completed) {
    try {
        await apiRequest(`${API_BASE}/tasks.php`, {
            method: 'PUT',
            body: JSON.stringify({ id: taskId, completed: completed ? 1 : 0 })
        });
        
        const taskElement = document.querySelector(`.task-item[data-id="${taskId}"]`);
        if (taskElement) {
            taskElement.classList.toggle('completed-task', completed);
            const checkbox = taskElement.querySelector('.task-checkbox');
            checkbox.classList.toggle('checked', completed);
            
            // Efecto de animación
            taskElement.style.animation = 'none';
            setTimeout(() => {
                taskElement.style.animation = 'pulse 0.5s ease';
            }, 10);
        }
        
        // Recargar tareas para actualizar estadísticas
        if (currentListId) {
            loadTasks(currentListId);
        }
    } catch (err) {
        Swal.fire({ 
            icon: 'error', 
            title: 'Error al actualizar tarea', 
            text: err.message,
            confirmButtonColor: '#10b981'
        });
    }
}

// --- Eliminar tarea ---
async function deleteTaskConfirmed(taskId) {
    try {
        await apiRequest(`${API_BASE}/tasks.php?id=${taskId}`, { method: 'DELETE' });
        loadTasks(currentListId);
        Swal.fire({ 
            icon: 'success', 
            title: '¡Tarea eliminada!', 
            timer: 1200, 
            showConfirmButton: false,
            toast: true,
            position: 'top-end'
        });
    } catch (err) {
        Swal.fire({ 
            icon: 'error', 
            title: 'Error al eliminar tarea', 
            text: err.message,
            confirmButtonColor: '#10b981'
        });
    }
}

// --- Abrir modal para editar tarea ---
function openEditTaskModal(id, text) {
    editingTaskId = id;
    editTaskInput.value = text;
    editTaskModal.style.display = 'flex';
    setTimeout(() => {
        editTaskInput.focus();
        editTaskInput.select();
    }, 100);
}

// --- Guardar edición de tarea ---
saveEditTaskBtn.addEventListener('click', async () => {
    const newText = editTaskInput.value.trim();
    if (!newText) {
        Swal.fire({ 
            icon: 'warning', 
            title: 'Texto vacío', 
            text: 'El texto de la tarea no puede estar vacío.',
            confirmButtonColor: '#10b981'
        });
        return;
    }
    
    try {
        await apiRequest(`${API_BASE}/tasks.php`, {
            method: 'PUT',
            body: JSON.stringify({ id: editingTaskId, text: newText })
        });
        loadTasks(currentListId);
        editTaskModal.style.display = 'none';
        Swal.fire({ 
            icon: 'success', 
            title: '¡Tarea actualizada!', 
            timer: 1500, 
            showConfirmButton: false,
            toast: true,
            position: 'top-end'
        });
    } catch (err) {
        Swal.fire({ 
            icon: 'error', 
            title: 'Error al guardar', 
            text: err.message,
            confirmButtonColor: '#10b981'
        });
    }
});

cancelEditTaskBtn.addEventListener('click', () => editTaskModal.style.display = 'none');
closeEditTaskModal.addEventListener('click', () => editTaskModal.style.display = 'none');

// --- Drag & Drop ---
function handleDragStart() {
    draggedItem = this;
    setTimeout(() => this.classList.add('dragging'), 0);
}

function handleDragEnd() {
    this.classList.remove('dragging');
}

function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.task-item:not(.dragging)')];
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) return { offset: offset, element: child };
        return closest;
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

taskList.addEventListener('dragover', e => {
    e.preventDefault();
    const afterElement = getDragAfterElement(taskList, e.clientY);
    const indicator = document.querySelector('.drag-indicator');
    if (indicator) indicator.remove();
    
    if (afterElement == null) {
        taskList.appendChild(draggedItem);
    } else {
        taskList.insertBefore(draggedItem, afterElement);
    }
});

taskList.addEventListener('drop', e => {
    e.preventDefault();
    if (!draggedItem) return;
    draggedItem = null;
});

// --- Crear nueva tarea ---
addTaskBtn.addEventListener('click', () => {
    if (!currentListId) {
        Swal.fire({ 
            icon: 'info', 
            title: 'Selecciona una lista', 
            text: 'Primero crea o selecciona una lista para añadir tareas.',
            confirmButtonColor: '#10b981'
        });
        return;
    }
    
    taskNameInput.value = '';
    document.getElementById('taskStartDate').value = '';
    document.getElementById('taskDueDate').value = '';
    newTaskModal.style.display = 'flex';
    setTimeout(() => taskNameInput.focus(), 100);
});

addTaskConfirmBtn.addEventListener('click', async () => {
    const text = taskNameInput.value.trim();
    const startDate = document.getElementById('taskStartDate').value || null;
    const dueDate = document.getElementById('taskDueDate').value || null;
    
    if (!text) {
        Swal.fire({ 
            icon: 'warning', 
            title: 'Texto vacío', 
            text: 'Por favor, escribe una tarea.',
            confirmButtonColor: '#10b981'
        });
        return;
    }
    
    if (!dueDate) {
        Swal.fire({ 
            icon: 'warning', 
            title: 'Fecha límite requerida', 
            text: 'Por favor, selecciona una fecha límite.',
            confirmButtonColor: '#10b981'
        });
        return;
    }
    
    if (!currentListId) return;
    
    try {
        const payload = { list_id: currentListId, text };
        if (startDate) payload.start_date = startDate;
        if (dueDate) payload.due_date = dueDate;
        
        await apiRequest(`${API_BASE}/tasks.php`, { 
            method: 'POST', 
            body: JSON.stringify(payload) 
        });
        
        loadTasks(currentListId);
        newTaskModal.style.display = 'none';
        Swal.fire({ 
            icon: 'success', 
            title: '¡Tarea añadida!', 
            timer: 1500, 
            showConfirmButton: false,
            toast: true,
            position: 'top-end'
        });
    } catch (err) {
        Swal.fire({ 
            icon: 'error', 
            title: 'Error al crear tarea', 
            text: err.message,
            confirmButtonColor: '#10b981'
        });
    }
});

cancelTaskBtn.addEventListener('click', () => newTaskModal.style.display = 'none');
closeNewTaskModal.addEventListener('click', () => newTaskModal.style.display = 'none');

// --- Crear nueva lista ---
newListBtn.addEventListener('click', () => {
    listNameInput.value = '';
    hasSublistsCheckbox.checked = false;
    modal.style.display = 'flex';
    setTimeout(() => listNameInput.focus(), 100);
});

createBtn.addEventListener('click', async () => {
    const name = listNameInput.value.trim();
    const hasSublists = hasSublistsCheckbox.checked ? 1 : 0;
    
    if (!name) {
        Swal.fire({ 
            icon: 'warning', 
            title: 'Nombre vacío', 
            text: 'Por favor, escribe un nombre para la lista.',
            confirmButtonColor: '#10b981'
        });
        return;
    }
    
    try {
        await apiRequest(`${API_BASE}/lists.php`, {
            method: 'POST',
            body: JSON.stringify({ name, has_sublists: hasSublists })
        });
        
        await loadLists();
        modal.style.display = 'none';
        Swal.fire({ 
            icon: 'success', 
            title: '¡Lista creada!', 
            text: `"${name}" ha sido añadida.`,
            timer: 1800, 
            showConfirmButton: false,
            toast: true,
            position: 'top-end'
        });
    } catch (err) {
        Swal.fire({ 
            icon: 'error', 
            title: 'Error al crear lista', 
            text: err.message,
            confirmButtonColor: '#10b981'
        });
    }
});

cancelBtn.addEventListener('click', () => modal.style.display = 'none');
closeNewListModal.addEventListener('click', () => modal.style.display = 'none');

// --- Editar lista ---
editListOption.addEventListener('click', () => {
    const list = lists.find(l => l.id === editingListId);
    if (list) {
        editListInput.value = list.name;
        editListModal.style.display = 'flex';
        contextMenu.style.display = 'none';
        setTimeout(() => editListInput.focus(), 100);
    }
});

saveEditListBtn.addEventListener('click', async () => {
    const newName = editListInput.value.trim();
    if (!newName) {
        Swal.fire({ 
            icon: 'warning', 
            title: 'Nombre vacío', 
            text: 'El nombre no puede estar vacío.',
            confirmButtonColor: '#10b981'
        });
        return;
    }
    
    try {
        await apiRequest(`${API_BASE}/lists.php`, {
            method: 'PUT',
            body: JSON.stringify({ id: editingListId, name: newName })
        });
        loadLists();
        editListModal.style.display = 'none';
        Swal.fire({ 
            icon: 'success', 
            title: '¡Lista actualizada!', 
            timer: 1500, 
            showConfirmButton: false,
            toast: true,
            position: 'top-end'
        });
    } catch (err) {
        Swal.fire({ 
            icon: 'error', 
            title: 'Error al guardar', 
            text: err.message,
            confirmButtonColor: '#10b981'
        });
    }
});

cancelEditListBtn.addEventListener('click', () => editListModal.style.display = 'none');
closeEditListModal.addEventListener('click', () => editListModal.style.display = 'none');

// --- Eliminar lista ---
deleteListOption.addEventListener('click', async () => {
    if (lists.length <= 1) {
        Swal.fire({ 
            icon: 'info', 
            title: 'Atención', 
            text: 'No puedes eliminar la única lista.',
            confirmButtonColor: '#10b981'
        });
        contextMenu.style.display = 'none';
        return;
    }
    
    Swal.fire({
        title: '¿Eliminar lista?',
        html: `Se eliminarán <b>esta lista y todas sus tareas</b>.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar',
        reverseButtons: true,
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#64748b'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                await apiRequest(`${API_BASE}/lists.php?id=${editingListId}`, { method: 'DELETE' });
                
                if (currentListId === editingListId) {
                    currentListId = lists.find(l => l.id !== editingListId)?.id || lists[0]?.id;
                }
                
                await loadLists();
                Swal.fire({ 
                    icon: 'success', 
                    title: '¡Lista eliminada!', 
                    timer: 1500, 
                    showConfirmButton: false,
                    toast: true,
                    position: 'top-end'
                });
            } catch (err) {
                Swal.fire({ 
                    icon: 'error', 
                    title: 'Error al eliminar', 
                    text: err.message,
                    confirmButtonColor: '#10b981'
                });
            }
        }
    });
    
    contextMenu.style.display = 'none';
});

// --- Mostrar menú contextual ---
function showContextMenu(listId, x, y) {
    editingListId = listId;
    contextMenu.style.display = 'block';
    contextMenu.style.left = `${x}px`;
    contextMenu.style.top = `${y}px`;
    
    // Asegurar que el menú no se salga de la pantalla
    const rect = contextMenu.getBoundingClientRect();
    if (rect.right > window.innerWidth) {
        contextMenu.style.left = `${x - rect.width}px`;
    }
    if (rect.bottom > window.innerHeight) {
        contextMenu.style.top = `${y - rect.height}px`;
    }
}

document.addEventListener('click', (e) => {
    if (!contextMenu.contains(e.target) && !e.target.classList.contains('menu-dots')) {
        contextMenu.style.display = 'none';
    }
});

// --- Alternar sidebar ---
menuIcon.addEventListener('click', () => {
    const sidebar = document.querySelector('.sidebar');
    if (sidebarCollapsed) {
        sidebar.classList.remove('collapsed');
        sidebarCollapsed = false;
    } else {
        sidebar.classList.add('collapsed');
        sidebarCollapsed = true;
    }
});

// --- Búsqueda en tiempo real ---
let searchTimeout;
searchInput.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        loadTasks(currentListId);
    }, 300);
});

// === AJUSTES ===
const settingsIcon = document.querySelector('.settings-icon');
const backgroundImages = [
    'https://images.unsplash.com/photo-1503676242031-7397a3c4b594?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1470770903676-69b9820d348e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1550745165-9bc0b252726f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1477346611705-65d1883cee1e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1488190211105-8b0e65b80b4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80'
];

let selectedBackground = null;
let selectedFont = null;

function initSettingsModal() {
    backgroundOptions.innerHTML = '';
    
    backgroundImages.forEach((bg, index) => {
        const preview = document.createElement('div');
        preview.className = 'background-preview';
        preview.style.backgroundImage = `url('${bg}')`;
        preview.dataset.index = index;
        
        if (selectedBackground === bg || (!selectedBackground && index === 0)) {
            preview.classList.add('selected');
        }
        
        preview.addEventListener('click', () => {
            document.querySelectorAll('.background-preview').forEach(el => el.classList.remove('selected'));
            preview.classList.add('selected');
            selectedBackground = bg;
        });
        
        backgroundOptions.appendChild(preview);
    });
    
    loadSavedSettings();
}

function loadSavedSettings() {
    const savedBg = localStorage.getItem('appBackground');
    const savedFont = localStorage.getItem('appFontFamily');
    
    if (savedBg) {
        selectedBackground = savedBg;
        document.body.style.backgroundImage = `url('${savedBg}')`;
        
        const preview = Array.from(backgroundOptions.children).find(p => 
            p.style.backgroundImage.includes(savedBg)
        );
        if (preview) preview.classList.add('selected');
    }
    
    if (savedFont) {
        document.body.style.fontFamily = savedFont;
        fontSelect.value = savedFont;
        selectedFont = savedFont;
    }
}

settingsIcon.addEventListener('click', () => {
    initSettingsModal();
    settingsModal.style.display = 'flex';
});

cancelSettingsBtn.addEventListener('click', () => settingsModal.style.display = 'none');
closeSettingsModal.addEventListener('click', () => settingsModal.style.display = 'none');

saveSettingsBtn.addEventListener('click', () => {
    const bgToSave = selectedBackground || backgroundImages[0];
    const fontToSave = fontSelect.value;
    
    localStorage.setItem('appBackground', bgToSave);
    localStorage.setItem('appFontFamily', fontToSave);
    
    document.body.style.backgroundImage = `url('${bgToSave}')`;
    document.body.style.fontFamily = fontToSave;
    
    settingsModal.style.display = 'none';
    Swal.fire({ 
        icon: 'success', 
        title: '¡Ajustes guardados!', 
        timer: 1500, 
        showConfirmButton: false,
        toast: true,
        position: 'top-end'
    });
});

// === INICIALIZAR APP ===
async function initApp() {
    try {
        await loadLists();
        
        if (lists.length === 0) {
            taskList.innerHTML = '<li style="text-align:center; padding:40px 20px; color:#94a3b8; font-size:1.1rem;">No hay listas. Crea una nueva para empezar.</li>';
            mainHeader.textContent = 'TaskMaster Pro';
            tasksTitle.textContent = 'Bienvenido';
        }
    } catch (err) {
        console.error('Error al inicializar:', err);
        Swal.fire({ 
            icon: 'error', 
            title: 'Error al iniciar la app', 
            text: err.message,
            confirmButtonColor: '#10b981'
        });
    }
    
    loadSavedSettings();
    
    // Cerrar modales con Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            modal.style.display = 'none';
            newTaskModal.style.display = 'none';
            editTaskModal.style.display = 'none';
            editListModal.style.display = 'none';
            settingsModal.style.display = 'none';
            contextMenu.style.display = 'none';
        }
    });
}

// Iniciar aplicación
window.addEventListener('DOMContentLoaded', initApp);