// Supabase Configuration - Replace with your project details
const SUPABASE_URL = 'https://gmrlksfiexjpobgbtqum.supabase.co'; // e.g., 'https://your-project.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdtcmxrc2ZpZXhqcG9iZ2J0cXVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgxMTM0NDEsImV4cCI6MjA3MzY4OTQ0MX0.WrWKcaFvG6xHj2MWD7JgsHkFzJH9zBsQpwk2EQcyfhw'; // From Supabase Dashboard > Settings > API

// Initialize Supabase client
const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// DOM Elements
const taskForm = document.getElementById('taskForm');
const formTitle = document.getElementById('formTitle');
const taskIdInput = document.getElementById('taskId');
const titleInput = document.getElementById('title');
const descriptionInput = document.getElementById('description');
const dueDateInput = document.getElementById('due_date');
const statusInput = document.getElementById('status');
const priorityInput = document.getElementById('priority');
const cancelEditBtn = document.getElementById('cancelEdit');
const tasksContainer = document.getElementById('tasksContainer');
const noTasksMsg = document.getElementById('noTasks');

// Load tasks on page load
document.addEventListener('DOMContentLoaded', loadTasks);

// Form submission handler (Create or Update)
taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!titleInput.value.trim()) {
    Swal.fire({
        icon: 'warning',
        title: 'Oops...',
        text: 'Title is required!'
    });
    return;
}

    
    const taskData = {
        title: titleInput.value.trim(),
        description: descriptionInput.value.trim() || null,
        due_date: dueDateInput.value || null,
        status: statusInput.value,
        priority: priorityInput.value
    };
    
    const taskId = taskIdInput.value;
    
    let result;
    if (taskId) {
        // Update existing task
        result = await client
            .from('tasks')
            .update(taskData)
            .eq('id', taskId);
    } else {
        // Create new task
        result = await client
            .from('tasks')
            .insert([taskData]);
    }
    
    if (result.error) {
    console.error('Error:', result.error);
    Swal.fire('Error', result.error.message, 'error');
} else {
    const isUpdate = !!taskId;
    resetForm();
    loadTasks();

    Swal.fire({
        icon: 'success',
        title: isUpdate ? 'Task updated successfully!' : 'Task added successfully!',
        timer: 1500,
        showConfirmButton: false
    });
}

});

// Cancel edit handler
cancelEditBtn.addEventListener('click', resetForm);

// Load and display all tasks
async function loadTasks() {
    const { data: tasks, error } = await client
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });
    
    if (error) {
        console.error('Error loading tasks:', error);
        alert('Error loading tasks: ' + error.message);
        return;
    }
    
    // Clear container
    tasksContainer.innerHTML = '';
    
    if (tasks.length === 0) {
        noTasksMsg.classList.remove('hidden');
        return;
    }
    
    noTasksMsg.classList.add('hidden');
    
    // Render each task as a card
    tasks.forEach(task => {
        const taskCard = createTaskCard(task);
        tasksContainer.appendChild(taskCard);
    });
}

// Create a task card element
function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = 'bg-gray-50 rounded-lg p-4 border border-gray-200 hover:shadow-md transition-shadow';
    
    // Status badge
    const statusColor = getStatusColor(task.status);
    const statusBadge = `<span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-${statusColor}-100 text-${statusColor}-800">${task.status.replace('_', ' ')}</span>`;
    
    // Priority badge
    const priorityColor = getPriorityColor(task.priority);
    const priorityBadge = `<span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-${priorityColor}-100 text-${priorityColor}-800">${task.priority}</span>`;
    
    // Due date formatting
    const dueDateFormatted = task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No due date';
const dueDateLabel = task.due_date ? getDueDateLabel(task.due_date) : '';

    
    card.innerHTML = `
  <h3 class="text-lg font-medium text-gray-900 mb-2">${task.title}</h3>
  ${task.description ? `<p class="text-sm text-gray-600 mb-3">${task.description}</p>` : ''}

  <div class="flex flex-wrap gap-2 mb-3 text-xs uppercase">
      ${statusBadge}
      ${priorityBadge}
      ${dueDateLabel ? `
        <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold 
          ${dueDateLabel.includes('Overdue') 
            ? 'bg-red-100 text-red-700' 
            : 'bg-green-100 text-green-700'}">
          ${dueDateLabel}
        </span>
      ` : ''}
  </div>

  <p class="text-sm text-gray-500 mb-4">Due: ${dueDateFormatted}</p>

  <div class="flex justify-between space-x-2">
      <button onclick="editTask('${task.id}')" class="px-3 py-1 text-sm text-blue-600 bg-blue-100 rounded hover:bg-blue-200">Edit</button>
      <button onclick="deleteTask('${task.id}')" class="px-3 py-1 text-sm text-red-600 bg-red-100 rounded hover:bg-red-200">Delete</button>
      <a href="task-detail.html?id=${task.id}" class="px-3 py-1 text-sm text-white bg-primary rounded hover:bg-blue-700">View Details</a>
  </div>
`;
    
    return card;
}

// Edit task: Populate form with task data
function editTask(id) {
    // Fetch single task (could cache, but simple fetch for now)
    client
        .from('tasks')
        .select('*')
        .eq('id', id)
        .single()
        .then(({ data: task, error }) => {
            if (error) {
                alert('Error loading task: ' + error.message);
                return;
            }
            
            // Populate form
            taskIdInput.value = task.id;
            titleInput.value = task.title;
            descriptionInput.value = task.description || '';
            dueDateInput.value = task.due_date || '';
            statusInput.value = task.status;
            priorityInput.value = task.priority;
            
            formTitle.textContent = 'Edit Task';
            cancelEditBtn.classList.remove('hidden');
        });
}

// Delete task
async function deleteTask(id) {
    const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'This task will be permanently deleted!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) return;

    const { error } = await client
        .from('tasks')
        .delete()
        .eq('id', id);

    if (error) {
        console.error('Error deleting task:', error);
        Swal.fire('Error', error.message, 'error');
    } else {
        loadTasks(); // Refresh list

        Swal.fire({
            icon: 'success',
            title: 'Deleted!',
            text: 'The task has been deleted.',
            timer: 1500,
            showConfirmButton: false
        });
    }
}


// Reset form to add mode
function resetForm() {
    taskForm.reset();
    taskIdInput.value = '';
    formTitle.textContent = 'Add New Task';
    cancelEditBtn.classList.add('hidden'); // Hide if you want, but it's always there
    statusInput.value = 'pending';
    priorityInput.value = 'medium';
}

// Helper: Get color for status
function getStatusColor(status) {
    switch (status) {
        case 'pending': return 'yellow';
        case 'in_progress': return 'blue';
        case 'completed': return 'green';
        default: return 'gray';
    }
}

// Helper: Get color for priority
function getPriorityColor(priority) {
    switch (priority) {
        case 'low': return 'green';
        case 'medium': return 'yellow';
        case 'high': return 'red';
        default: return 'gray';
    }
}

function getDueDateLabel(dueDate) {
    if (!dueDate) return '';

    const today = new Date();
    today.setHours(0, 0, 0, 0); // remove time

    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);

    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 0) {
        return `${diffDays} day${diffDays > 1 ? 's' : ''} remaining`;
    } else if (diffDays === 0) {
        return 'Due today';
    } else {
        return `Overdue by ${Math.abs(diffDays)} day${Math.abs(diffDays) > 1 ? 's' : ''}`;
    }
}
