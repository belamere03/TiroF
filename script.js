// Tiro Task Manager - Premium Task Management Application
// Features: Advanced UI, Drag & Drop, Priority Management, Theme Toggle, Local Storage, Animations

class TaskManager {
    constructor() {
        this.tasks = [];
        this.taskIdCounter = 1;
        this.taskToRemove = null;
        this.currentTheme = localStorage.getItem('tiro-theme') || 'light';
        this.sortOrder = 'priority'; // priority, date, alphabetical
        this.isLoading = false;
        
        this.init();
    }

    init() {
        this.showLoadingOverlay();
        
        setTimeout(() => {
            this.loadTasks();
            this.setupTheme();
            this.renderTasks();
            this.updateStats();
            this.setupEventListeners();
            this.setupAnimations();
            this.hideLoadingOverlay();
        }, 1000);
    }

    setupEventListeners() {
        // Enhanced input handling
        const taskInput = document.getElementById('task-name');
        taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });

        // Priority selector handling
        const priorityInputs = document.querySelectorAll('input[name="priority"]');
        priorityInputs.forEach(input => {
            input.addEventListener('change', () => {
                this.updatePriorityUI();
            });
        });

        // Auto-focus task input with delay
        setTimeout(() => taskInput.focus(), 100);

        // Add ripple effect to buttons
        this.addRippleEffects();
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case 'n':
                        e.preventDefault();
                        taskInput.focus();
                        break;
                    case 't':
                        e.preventDefault();
                        this.toggleTheme();
                        break;
                }
            }
        });
    }

    setupAnimations() {
        // Add staggered animations to existing tasks
        const taskItems = document.querySelectorAll('.task-item');
        taskItems.forEach((item, index) => {
            item.style.animationDelay = `${index * 0.1}s`;
        });
    }

    addRippleEffects() {
        const buttons = document.querySelectorAll('.premium-btn, .premium-cta');
        buttons.forEach(button => {
            button.addEventListener('click', (e) => {
                this.createRipple(e, button);
            });
        });
    }

    createRipple(event, element) {
        const ripple = element.querySelector('.btn-ripple');
        if (!ripple) return;

        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        const rippleElement = document.createElement('div');
        rippleElement.style.cssText = `
            position: absolute;
            top: ${y}px;
            left: ${x}px;
            width: ${size}px;
            height: ${size}px;
            background: rgba(255, 255, 255, 0.3);
            border-radius: 50%;
            transform: scale(0);
            animation: ripple-animation 0.6s ease-out;
            pointer-events: none;
        `;

        ripple.appendChild(rippleElement);

        setTimeout(() => {
            rippleElement.remove();
        }, 600);
    }

    updatePriorityUI() {
        // Visual feedback for priority selection
        const selectedPriority = document.querySelector('input[name="priority"]:checked').value;
        const priorityOptions = document.querySelectorAll('.priority-option');
        
        priorityOptions.forEach(option => {
            option.style.transform = 'translateX(0)';
        });
        
        const selectedOption = document.querySelector(`#priority-${selectedPriority}`).nextElementSibling;
        selectedOption.style.transform = 'translateX(8px)';
    }

    showLoadingOverlay() {
        const overlay = document.getElementById('loading-overlay');
        overlay.classList.add('show');
    }

    hideLoadingOverlay() {
        const overlay = document.getElementById('loading-overlay');
        overlay.classList.remove('show');
    }

    setupTheme() {
        document.documentElement.setAttribute('data-theme', this.currentTheme);
        const themeIcon = document.querySelector('.theme-icon');
        themeIcon.textContent = this.currentTheme === 'dark' ? '☀️' : '🌙';
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setupTheme();
        localStorage.setItem('tiro-theme', this.currentTheme);
        
        // Add animation effect
        document.body.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            document.body.style.transition = '';
        }, 300);
    }

    addTask() {
        const taskName = document.getElementById('task-name').value.trim();
        const priority = document.querySelector('input[name="priority"]:checked').value;
        const dueDate = document.getElementById('due-date').value;

        if (!taskName) {
            this.showNotification('Please enter a task name', 'error');
            this.shakeElement(document.getElementById('task-name'));
            return;
        }

        // Show loading state
        const addBtn = document.querySelector('.premium-cta');
        const originalContent = addBtn.innerHTML;
        addBtn.innerHTML = '<div class="loading-spinner-small"></div>';
        addBtn.disabled = true;

        setTimeout(() => {
            const task = {
                id: this.taskIdCounter++,
                name: taskName,
                priority: priority,
                dueDate: dueDate,
                completed: false,
                createdAt: new Date().toISOString()
            };

            this.tasks.push(task);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.clearForm();
            this.showNotification('Task created successfully! ✨', 'success');
            
            // Restore button
            addBtn.innerHTML = originalContent;
            addBtn.disabled = false;
            
            // Focus back to input
            setTimeout(() => document.getElementById('task-name').focus(), 100);
        }, 500);
    }

    addQuickTask(taskName) {
        const task = {
            id: this.taskIdCounter++,
            name: taskName,
            priority: 'medium',
            dueDate: '',
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.showNotification(`Quick task "${taskName}" added! 🚀`, 'success');
    }

    sortTasks() {
        const orders = ['priority', 'date', 'alphabetical'];
        const currentIndex = orders.indexOf(this.sortOrder);
        this.sortOrder = orders[(currentIndex + 1) % orders.length];
        
        this.renderTasks();
        this.showNotification(`Sorted by ${this.sortOrder} 📊`, 'info');
    }

    shakeElement(element) {
        element.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            element.style.animation = '';
        }, 500);
    }

    removeTask(taskId) {
        this.taskToRemove = taskId;
        this.showRemoveModal();
    }

    removeTaskConfirmed() {
        if (this.taskToRemove) {
            this.tasks = this.tasks.filter(task => task.id !== this.taskToRemove);
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.closeRemoveModal();
            this.showNotification('Task removed successfully', 'info');
            this.taskToRemove = null;
        }
    }

    toggleTaskCompletion(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            
            const action = task.completed ? 'completed' : 'reopened';
            this.showNotification(`Task ${action}!`, 'success');
        }
    }

    showTaskDetails(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;

        const modal = document.getElementById('task-details-modal');
        const content = document.getElementById('modal-content');
        
        const formatDate = (dateStr) => {
            if (!dateStr) return 'Not set';
            return new Date(dateStr).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        };

        const priorityEmoji = {
            high: '🔴',
            medium: '🟡',
            low: '🟢'
        };

        content.innerHTML = `
            <div class="task-detail-item">
                <strong>Task Name:</strong>
                <span>${task.name}</span>
            </div>
            <div class="task-detail-item">
                <strong>Priority:</strong>
                <span>${priorityEmoji[task.priority]} ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</span>
            </div>
            <div class="task-detail-item">
                <strong>Due Date:</strong>
                <span>${formatDate(task.dueDate)}</span>
            </div>
            <div class="task-detail-item">
                <strong>Status:</strong>
                <span class="${task.completed ? 'completed' : 'pending'}">${task.completed ? '✅ Completed' : '⏳ Pending'}</span>
            </div>
            <div class="task-detail-item">
                <strong>Created:</strong>
                <span>${formatDate(task.createdAt)}</span>
            </div>
        `;

        this.showModal(modal);
    }

    renderTasks() {
        const tasksList = document.getElementById('tasks');
        tasksList.innerHTML = '';

        if (this.tasks.length === 0) {
            tasksList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📝</div>
                    <h3>No tasks yet</h3>
                    <p>Create your first task to begin your productive journey!</p>
                </div>
            `;
            return;
        }

        // Enhanced sorting logic
        const sortedTasks = [...this.tasks].sort((a, b) => {
            // Always show incomplete tasks first
            if (a.completed !== b.completed) {
                return a.completed ? 1 : -1;
            }
            
            // Apply selected sort order
            switch (this.sortOrder) {
                case 'priority':
                    const priorityOrder = { high: 3, medium: 2, low: 1 };
                    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
                        return priorityOrder[b.priority] - priorityOrder[a.priority];
                    }
                    break;
                    
                case 'date':
                    if (a.dueDate && b.dueDate) {
                        return new Date(a.dueDate) - new Date(b.dueDate);
                    }
                    if (a.dueDate && !b.dueDate) return -1;
                    if (!a.dueDate && b.dueDate) return 1;
                    break;
                    
                case 'alphabetical':
                    return a.name.localeCompare(b.name);
            }
            
            // Secondary sort by creation date
            return new Date(b.createdAt) - new Date(a.createdAt);
        });

        // Render tasks with staggered animation
        sortedTasks.forEach((task, index) => {
            setTimeout(() => {
                const taskElement = this.createTaskElement(task);
                taskElement.style.animationDelay = `${index * 0.1}s`;
                tasksList.appendChild(taskElement);
            }, index * 50);
        });
    }

    createTaskElement(task) {
        const li = document.createElement('li');
        li.className = `task-item priority-${task.priority} ${task.completed ? 'completed' : ''}`;
        li.draggable = true;
        li.dataset.taskId = task.id;

        const formatDate = (dateStr) => {
            if (!dateStr) return '';
            const date = new Date(dateStr);
            const today = new Date();
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            
            let dateLabel = date.toLocaleDateString();
            let dateClass = 'task-date';
            
            // Enhanced date formatting
            if (date.toDateString() === today.toDateString()) {
                dateLabel = '📅 Today';
                dateClass += ' today';
            } else if (date.toDateString() === tomorrow.toDateString()) {
                dateLabel = '📅 Tomorrow';
                dateClass += ' tomorrow';
            } else if (date < today && !task.completed) {
                dateClass += ' overdue';
                dateLabel = '⚠️ Overdue';
            }
            
            return `<span class="${dateClass}">${dateLabel}</span>`;
        };

        const priorityLabels = {
            high: 'URGENT',
            medium: 'IMPORTANT', 
            low: 'NORMAL'
        };

        const priorityEmojis = {
            high: '🔥',
            medium: '⚡', 
            low: '💚'
        };

        // Calculate task age
        const createdDate = new Date(task.createdAt);
        const daysSinceCreated = Math.floor((new Date() - createdDate) / (1000 * 60 * 60 * 24));
        
        li.innerHTML = `
            <div class="task-content">
                <div class="task-header">
                    <div class="task-name">${task.name}</div>
                    <div class="task-priority">
                        ${priorityEmojis[task.priority]} ${priorityLabels[task.priority]}
                    </div>
                </div>
                <div class="task-meta">
                    <div class="task-info">
                        ${formatDate(task.dueDate)}
                        ${daysSinceCreated > 0 ? `<span class="task-age">${daysSinceCreated}d ago</span>` : ''}
                    </div>
                    <div class="task-actions">
                        <button class="task-btn btn-complete" onclick="taskManager.toggleTaskCompletion(${task.id})" title="${task.completed ? 'Mark as pending' : 'Mark as completed'}">
                            ${task.completed ? '🔄' : '✅'}
                        </button>
                        <button class="task-btn btn-details" onclick="taskManager.showTaskDetails(${task.id})" title="View details">
                            📋
                        </button>
                        <button class="task-btn btn-remove" onclick="taskManager.removeTask(${task.id})" title="Remove task">
                            🗑️
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Enhanced drag event listeners
        li.addEventListener('dragstart', (e) => {
            li.classList.add('dragging');
            e.dataTransfer.setData('text/plain', task.id);
            e.dataTransfer.effectAllowed = 'move';
        });

        li.addEventListener('dragend', () => {
            li.classList.remove('dragging');
        });

        // Add hover effects
        li.addEventListener('mouseenter', () => {
            li.style.setProperty('--priority-glow', `var(--priority-${task.priority}-glow)`);
        });

        return li;
    }

    updateStats() {
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(task => task.completed).length;
        const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
        
        // Animate counter updates
        this.animateCounter('total-tasks', totalTasks);
        this.animateCounter('completed-tasks', completedTasks);
        this.animateCounter('header-total', totalTasks);
        
        // Update progress bar
        const progressBar = document.getElementById('progress-bar');
        if (progressBar) {
            setTimeout(() => {
                progressBar.style.width = `${completionRate}%`;
            }, 300);
        }
        
        // Update circular progress
        const completionCircle = document.getElementById('completion-circle');
        if (completionCircle) {
            const circumference = 100;
            const offset = circumference - (completionRate / 100) * circumference;
            completionCircle.style.strokeDasharray = `${completionRate}, 100`;
        }
    }

    animateCounter(elementId, targetValue) {
        const element = document.getElementById(elementId);
        if (!element) return;
        
        const startValue = parseInt(element.textContent) || 0;
        const duration = 500;
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentValue = Math.round(startValue + (targetValue - startValue) * easeOut);
            
            element.textContent = currentValue;
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }

    clearForm() {
        document.getElementById('task-name').value = '';
        document.querySelector('input[name="priority"][value="low"]').checked = true;
        document.getElementById('due-date').value = '';
        document.getElementById('task-name').focus();
    }

    showModal(modal) {
        modal.classList.add('show');
        modal.style.display = 'flex';
    }

    closeModal() {
        const modal = document.getElementById('task-details-modal');
        modal.classList.remove('show');
        modal.style.display = 'none';
    }

    showRemoveModal() {
        const modal = document.getElementById('remove-task-modal');
        this.showModal(modal);
    }

    closeRemoveModal() {
        const modal = document.getElementById('remove-task-modal');
        modal.classList.remove('show');
        modal.style.display = 'none';
        this.taskToRemove = null;
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${this.getNotificationIcon(type)}</span>
                <span class="notification-message">${message}</span>
            </div>
        `;

        // Add to DOM
        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => notification.classList.add('show'), 100);

        // Remove after delay
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    getNotificationIcon(type) {
        const icons = {
            success: '✅',
            error: '❌',
            info: 'ℹ️',
            warning: '⚠️'
        };
        return icons[type] || 'ℹ️';
    }

    saveTasks() {
        localStorage.setItem('tiro-tasks', JSON.stringify(this.tasks));
        localStorage.setItem('tiro-counter', this.taskIdCounter.toString());
    }

    loadTasks() {
        const savedTasks = localStorage.getItem('tiro-tasks');
        const savedCounter = localStorage.getItem('tiro-counter');
        
        if (savedTasks) {
            this.tasks = JSON.parse(savedTasks);
        }
        
        if (savedCounter) {
            this.taskIdCounter = parseInt(savedCounter);
        }
    }
}

// Drag and Drop Functions
function allowDrop(event) {
    event.preventDefault();
    const taskList = document.getElementById('task-list');
    taskList.classList.add('drag-over');
}

function drop(event) {
    event.preventDefault();
    const taskList = document.getElementById('task-list');
    taskList.classList.remove('drag-over');
    
    const taskId = parseInt(event.dataTransfer.getData('text/plain'));
    console.log('Task dropped:', taskId);
    // Future enhancement: reordering functionality can be added here
}

// Global function wrappers for onclick handlers
function addTask() {
    taskManager.addTask();
}

function addQuickTask(taskName) {
    taskManager.addQuickTask(taskName);
}

function sortTasks() {
    taskManager.sortTasks();
}

function toggleTheme() {
    taskManager.toggleTheme();
}

function closeModal() {
    taskManager.closeModal();
}

function closeRemoveModal() {
    taskManager.closeRemoveModal();
}

function removeTaskConfirmed() {
    taskManager.removeTaskConfirmed();
}

// Initialize the app
let taskManager;

document.addEventListener('DOMContentLoaded', () => {
    taskManager = new TaskManager();
});

// Enhanced CSS for additional features
const additionalCSS = `
/* Enhanced Notification Styles */
.notification {
    position: fixed;
    top: 100px;
    right: 20px;
    background: var(--glass-bg);
    backdrop-filter: blur(var(--premium-blur));
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-xl);
    padding: var(--spacing-lg);
    box-shadow: 0 16px 48px var(--glass-shadow-hover);
    transform: translateX(400px) scale(0.9);
    opacity: 0;
    transition: all 0.4s var(--ease-bounce);
    z-index: 2000;
    max-width: 320px;
    min-width: 280px;
}

.notification.show {
    transform: translateX(0) scale(1);
    opacity: 1;
}

.notification-content {
    display: flex;
    align-items: center;
    gap: var(--spacing-md);
}

.notification-icon {
    font-size: var(--text-xl);
    flex-shrink: 0;
}

.notification-message {
    color: var(--text-primary);
    font-weight: 600;
    font-size: var(--text-base);
    line-height: 1.4;
}

.notification-success {
    border-left: 4px solid var(--priority-low);
    background: linear-gradient(135deg, var(--glass-bg), rgba(16, 185, 129, 0.05));
}

.notification-error {
    border-left: 4px solid var(--priority-high);
    background: linear-gradient(135deg, var(--glass-bg), rgba(239, 68, 68, 0.05));
}

.notification-info {
    border-left: 4px solid var(--primary-color);
    background: linear-gradient(135deg, var(--glass-bg), rgba(59, 130, 246, 0.05));
}

.notification-warning {
    border-left: 4px solid var(--priority-medium);
    background: linear-gradient(135deg, var(--glass-bg), rgba(245, 158, 11, 0.05));
}

/* Task Detail Items Enhanced */
.task-detail-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--spacing-lg) 0;
    border-bottom: 1px solid var(--glass-border);
    transition: all var(--animation-speed) var(--ease-premium);
}

.task-detail-item:hover {
    background: rgba(59, 130, 246, 0.02);
    padding-left: var(--spacing-sm);
    border-radius: var(--radius-sm);
}

.task-detail-item:last-child {
    border-bottom: none;
}

.task-detail-item strong {
    color: var(--text-primary);
    min-width: 120px;
    font-weight: 600;
    font-size: var(--text-sm);
    text-transform: uppercase;
    letter-spacing: 1px;
}

.task-detail-item span {
    font-size: var(--text-base);
    font-weight: 500;
}

.task-detail-item span.completed {
    color: var(--priority-low);
    font-weight: 600;
}

.task-detail-item span.pending {
    color: var(--priority-medium);
    font-weight: 600;
}

/* Enhanced Task Meta Styles */
.task-info {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xs);
}

.task-age {
    font-size: var(--text-xs);
    color: var(--text-tertiary);
    font-weight: 500;
}

.task-date.today {
    color: var(--secondary-color);
    font-weight: 600;
}

.task-date.tomorrow {
    color: var(--accent-color);
    font-weight: 600;
}

.task-date.overdue {
    color: var(--priority-high);
    font-weight: 700;
    animation: pulse-urgent 2s ease-in-out infinite;
}

/* Loading Spinner for Button */
.loading-spinner-small {
    width: 20px;
    height: 20px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    border-top-color: white;
    animation: spin 1s ease-in-out infinite;
    margin: 0 auto;
}

/* Shake Animation */
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-4px); }
    20%, 40%, 60%, 80% { transform: translateX(4px); }
}

/* Ripple Animation */
@keyframes ripple-animation {
    to {
        transform: scale(2);
        opacity: 0;
    }
}

/* Pulse Animation for Urgent Tasks */
@keyframes pulse-urgent {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
}

/* Enhanced Task Actions */
.task-actions {
    opacity: 0;
    transform: translateY(4px);
    transition: all var(--animation-speed) var(--ease-premium);
}

.task-item:hover .task-actions {
    opacity: 1;
    transform: translateY(0);
}

/* Responsive Enhancements */
@media (max-width: 768px) {
    .notification {
        right: var(--spacing-md);
        left: var(--spacing-md);
        max-width: none;
        top: 80px;
    }
    
    .task-actions {
        opacity: 1;
        transform: translateY(0);
    }
    
    .task-info {
        flex-direction: row;
        gap: var(--spacing-sm);
    }
}

@media (max-width: 480px) {
    .notification {
        padding: var(--spacing-md);
        min-width: 0;
    }
    
    .notification-message {
        font-size: var(--text-sm);
    }
}
`;

// Inject enhanced CSS
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalCSS;
document.head.appendChild(styleSheet);
