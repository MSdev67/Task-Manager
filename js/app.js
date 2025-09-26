// Main application logic
document.addEventListener('DOMContentLoaded', () => {
    // DOM elements
    const taskForm = document.getElementById('taskForm');
    const taskInput = document.getElementById('taskInput');
    const taskList = document.getElementById('taskList');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const totalTasks = document.getElementById('totalTasks');
    const completedTasks = document.getElementById('completedTasks');
    const pendingTasks = document.getElementById('pendingTasks');
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    // Current filter state
    let currentFilter = 'all';
    
    // Initialize the app
    function init() {
        loadTasks();
        setupEventListeners();
    }
    
    // Set up event listeners
    function setupEventListeners() {
        // Task form submission
        taskForm.addEventListener('submit', handleAddTask);
        
        // Filter buttons
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                // Update active button
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                // Update filter and re-render
                currentFilter = button.dataset.filter;
                loadTasks();
            });
        });
    }
    
    // Handle adding a new task
    function handleAddTask(e) {
        e.preventDefault();
        
        const taskText = taskInput.value.trim();
        if (taskText === '') return;
        
        // Add task to storage
        Storage.addTask(taskText);
        
        // Clear input and reload tasks
        taskInput.value = '';
        loadTasks();
        
        // Add animation to the new task
        const tasks = Storage.getTasks();
        const newTask = tasks[tasks.length - 1];
        if (newTask) {
            setTimeout(() => {
                const newTaskElement = document.querySelector(`[data-id="${newTask.id}"]`);
                if (newTaskElement) {
                    newTaskElement.classList.add('celebrate');
                    setTimeout(() => {
                        newTaskElement.classList.remove('celebrate');
                    }, 500);
                }
            }, 100);
        }
    }
    
    // Load and display tasks based on current filter
    function loadTasks() {
        const tasks = Storage.getTasks();
        
        // Filter tasks based on current filter
        let filteredTasks = tasks;
        if (currentFilter === 'pending') {
            filteredTasks = tasks.filter(task => !task.completed);
        } else if (currentFilter === 'completed') {
            filteredTasks = tasks.filter(task => task.completed);
        }
        
        // Render tasks
        renderTasks(filteredTasks);
        
        // Update progress and statistics
        updateProgress(tasks);
        updateStatistics(tasks);
    }
    
    // Render tasks to the DOM
    function renderTasks(tasks) {
        if (tasks.length === 0) {
            taskList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clipboard-list"></i>
                    <h3>No tasks found</h3>
                    <p>${currentFilter === 'all' ? 'Add your first task above!' : `No ${currentFilter} tasks found.`}</p>
                </div>
            `;
            return;
        }
        
        taskList.innerHTML = tasks.map(task => `
            <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                <span class="task-text ${task.completed ? 'completed' : ''}">${escapeHtml(task.text)}</span>
                <div class="task-actions">
                    <button class="edit-btn"><i class="fas fa-edit"></i> Edit</button>
                    <button class="delete-btn"><i class="fas fa-trash"></i> Delete</button>
                </div>
            </li>
        `).join('');
        
        // Add event listeners to task items
        document.querySelectorAll('.task-item').forEach(item => {
            const id = parseInt(item.dataset.id);
            const checkbox = item.querySelector('.task-checkbox');
            const editBtn = item.querySelector('.edit-btn');
            const deleteBtn = item.querySelector('.delete-btn');
            const taskText = item.querySelector('.task-text');
            
            // Toggle completion
            checkbox.addEventListener('change', () => {
                Storage.toggleTask(id);
                loadTasks();
                
                // Add celebration animation when completing a task
                if (checkbox.checked) {
                    item.classList.add('celebrate');
                    setTimeout(() => {
                        item.classList.remove('celebrate');
                    }, 500);
                }
            });
            
            // Edit task
            editBtn.addEventListener('click', () => {
                const newText = prompt('Edit your task:', taskText.textContent);
                if (newText !== null && newText.trim() !== '') {
                    Storage.updateTask(id, { text: newText.trim() });
                    loadTasks();
                }
            });
            
            // Delete task
            deleteBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to delete this task?')) {
                    Storage.deleteTask(id);
                    loadTasks();
                }
            });
        });
    }
    
    // Update progress bar and text
    function updateProgress(tasks) {
        const total = tasks.length;
        const completed = tasks.filter(task => task.completed).length;
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
        
        progressFill.style.width = `${percentage}%`;
        progressText.textContent = `${percentage}% Complete`;
        
        // Add celebration when reaching 100%
        if (percentage === 100 && total > 0) {
            progressFill.classList.add('celebrate');
            setTimeout(() => {
                progressFill.classList.remove('celebrate');
            }, 1000);
        }
    }
    
    // Update task statistics
    function updateStatistics(tasks) {
        const total = tasks.length;
        const completed = tasks.filter(task => task.completed).length;
        const pending = total - completed;
        
        totalTasks.textContent = total;
        completedTasks.textContent = completed;
        pendingTasks.textContent = pending;
        
        // Add animation to stats when they change
        [totalTasks, completedTasks, pendingTasks].forEach(stat => {
            stat.classList.add('celebrate');
            setTimeout(() => {
                stat.classList.remove('celebrate');
            }, 300);
        });
    }
    
    // Simple HTML escaping to prevent XSS
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    // Initialize the application
    init();
});