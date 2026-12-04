
import { TodoForm } from "#/components/todo-form"
import TodoList from "#/components/todolist"
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_home/')({ component: App })

function App() {
  return (
   <div className="flex flex-col gap-4 justify-center items-center my-10" >
   <TodoForm/>
   <TodoList/>
   </div>
  )
}
