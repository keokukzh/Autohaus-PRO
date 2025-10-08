import React, { useState } from 'react';
import { type Vehicle, type Todo } from '../types';
import { ClipboardDocumentListIcon, PlusCircleIcon, TrashIcon } from './Icon';

interface TodoListProps {
    vehicle: Vehicle;
    onUpdateVehicle: (updatedVehicle: Vehicle) => void;
}

const TodoList: React.FC<TodoListProps> = ({ vehicle, onUpdateVehicle }) => {
    const [newTodoText, setNewTodoText] = useState('');

    const handleAddTodo = () => {
        if (newTodoText.trim() === '') return;

        const newTodo: Todo = {
            id: `todo_${Date.now()}`,
            text: newTodoText.trim(),
            completed: false,
        };
        const updatedTodos = [...(vehicle.todos || []), newTodo];
        onUpdateVehicle({ ...vehicle, todos: updatedTodos });
        setNewTodoText('');
    };
    
    const handleToggleTodo = (todoId: string) => {
        const updatedTodos = (vehicle.todos || []).map(todo =>
            todo.id === todoId ? { ...todo, completed: !todo.completed } : todo
        );
        onUpdateVehicle({ ...vehicle, todos: updatedTodos });
    };

    const handleDeleteTodo = (todoId: string) => {
        const updatedTodos = (vehicle.todos || []).filter(todo => todo.id !== todoId);
        onUpdateVehicle({ ...vehicle, todos: updatedTodos });
    };

    const todos = vehicle.todos || [];
    const openTodosCount = todos.filter(t => !t.completed).length;

    return (
        <div className="bg-secondary/70 p-4 rounded-lg border h-full flex flex-col">
            <h2 className="text-lg font-semibold text-text-primary mb-3 flex items-center gap-2">
                <ClipboardDocumentListIcon className="w-6 h-6" />
                <span>Aufgaben ({openTodosCount} offen)</span>
            </h2>
            
            <div className="flex-grow space-y-2 overflow-y-auto pr-2">
                {todos.length === 0 ? (
                    <p className="text-sm text-text-secondary text-center py-4">Keine Aufgaben vorhanden.</p>
                ) : (
                    todos.map(todo => (
                        <div key={todo.id} className="flex items-center justify-between bg-card p-2 rounded-md group">
                            <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleToggleTodo(todo.id)}>
                                <input
                                    type="checkbox"
                                    checked={todo.completed}
                                    readOnly
                                    className="w-5 h-5 text-primary rounded border-gray-300 focus:ring-primary/50"
                                />
                                <span className={`text-sm ${todo.completed ? 'line-through text-text-secondary' : 'text-text-primary'}`}>
                                    {todo.text}
                                </span>
                            </div>
                            <button 
                                onClick={() => handleDeleteTodo(todo.id)}
                                className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <TrashIcon className="w-4 h-4" />
                            </button>
                        </div>
                    ))
                )}
            </div>

            <div className="mt-4 pt-4 border-t flex items-center gap-2">
                <input
                    type="text"
                    value={newTodoText}
                    onChange={(e) => setNewTodoText(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddTodo()}
                    placeholder="Neue Aufgabe hinzufügen..."
                    className="flex-grow bg-white border border-gray-300 rounded-md py-1.5 px-3 text-sm focus:ring-primary focus:border-primary"
                />
                <button
                    onClick={handleAddTodo}
                    className="text-primary hover:text-primary/80 transition-colors"
                >
                    <PlusCircleIcon className="w-7 h-7" />
                </button>
            </div>
        </div>
    );
};

export default TodoList;
