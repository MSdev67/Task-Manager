// Local Storage management for tasks
const Storage = {
    // Get all tasks from localStorage
    getTasks: () => {
        const tasks = localStorage.getItem('tasks');
        return tasks ? JSON.parse(tasks) : [];
    },
    
    // Save tasks to localStorage
    saveTasks: (tasks) => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    },
    
    // Add a new task
    addTask: (taskText) => {
        const tasks = Storage.getTasks();
        const newTask = {
            id: Date.now(), // Simple ID generation using timestamp
            text: taskText,
            completed: false,
            createdAt: new Date().toISOString()
        };
        tasks.push(newTask);
        Storage.saveTasks(tasks);
        return newTask;
    },
    
    // Update a task
    updateTask: (id, updates) => {
        const tasks = Storage.getTasks();
        const taskIndex = tasks.findIndex(task => task.id === id);
        if (taskIndex !== -1) {
            tasks[taskIndex] = { ...tasks[taskIndex], ...updates };
            Storage.saveTasks(tasks);
            return tasks[taskIndex];
        }
        return null;
    },
    
    // Delete a task
    deleteTask: (id) => {
        const tasks = Storage.getTasks();
        const updatedTasks = tasks.filter(task => task.id !== id);
        Storage.saveTasks(updatedTasks);
        return updatedTasks;
    },
    
    // Toggle task completion status
    toggleTask: (id) => {
        const tasks = Storage.getTasks();
        const taskIndex = tasks.findIndex(task => task.id === id);
        if (taskIndex !== -1) {
            tasks[taskIndex].completed = !tasks[taskIndex].completed;
            Storage.saveTasks(tasks);
            return tasks[taskIndex];
        }
        return null;
    }
};