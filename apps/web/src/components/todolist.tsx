import { getTodos, useTodo } from "#/hooks/use-todo";
import { TodoeDeleteDialog } from "./delete-button";

const TodoList = () => {
  const { data, isPending, isError } = getTodos();

  if (isPending) return <p>Loading...</p>;
  if (isError) return <p>Failed to load todos</p>;
  if (!data || data.length === 0) return <p>No todos found</p>;

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {data.map((todo) => (
        <div
          key={todo.id}
          className="flex items-center justify-between rounded-xl border bg-white p-4 shadow-sm"
        >
          <div className="space-y-1">
            <h3 className={todo.done ? "text-gray-400 line-through" : "font-medium"}>
              {todo.title}
            </h3>
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                todo.done ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {todo.done ? "Done" : "Pending"}
            </span>
          </div>

          <TodoeDeleteDialog name={todo.title} id={todo.id} />
        </div>
      ))}
    </div>
  );
};

export default TodoList;