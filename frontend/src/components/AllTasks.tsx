import { Clipboard, Plus } from 'lucide-react';
import { Header } from './Header';
import { Button } from './ui/button';
import TaskItem from './TaskItem';
import { useEffect, useState } from 'react';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from './ui/select';

type TaskFilter = 'all' | 'active' | 'completed';
export type TaskPriorities = 'low' | 'medium' | 'high';
const filterItems: TaskFilter[] = ['all', 'active', 'completed'];
const priorityItems: TaskPriorities[] = ['low', 'medium', 'high'];

type Task = {
  id: number;
  title: string;
  completed: boolean;
  description: string;
  priority: TaskPriorities;
};

type TaskResponse = {
  tasks: Task[];
};

type ProjectType = {
  id: number;
  name: string;
};

type ProjectResponse = {
  projects: ProjectType[];
};

const AllTasks = () => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProjectsLoading, setIsProjectsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [projectsError, setProjectsError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [pendingIds, setPendingIds] = useState<number[]>([]);
  const [priority, setPriority] = useState<TaskPriorities>('medium');
  const [projects, setProjects] = useState<ProjectType[]>([]);
  const [projectId, setProjectId] = useState<number | null>(null);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await fetch('http://localhost:3001/tasks');
        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status}`);
        }

        const tasks: TaskResponse = await response.json();
        setAllTasks(tasks.tasks);
      } catch (error) {
        setError('Failed to load tasks. Please try again later.');
        console.error('Failed to fetch tasks: ', error);
      } finally {
        setIsLoading(false);
      }
    };

    const getProjects = async () => {
      try {
        const response = await fetch('http://localhost:3001/projects');
        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status}`);
        }

        const projects: ProjectResponse = await response.json();
        setProjects(projects.projects);
        console.log(projects.projects);
      } catch (error) {
        setProjectsError('Failed to load projects. Please try again later.');
        console.error('Failed to fetch projects: ', error);
      } finally {
        setIsProjectsLoading(false);
      }
    };

    fetchTasks();
    getProjects();
  }, []);

  const totalTasks = allTasks.length;
  const completedTasks = allTasks.filter((task) => task.completed).length;
  const activeTasks = allTasks.filter((task) => !task.completed).length;

  const toggleTask = async (id: number) => {
    if (pendingIds.includes(id)) {
      console.log(`Task already has a pending request`);
      return;
    }
    setActionError(null);

    setPendingIds((prev) => {
      return [...prev, id];
    });

    try {
      const task = allTasks.find((task) => task.id === id);
      if (!task) {
        console.log(`Task wasn't found`);
        return;
      }

      const response = await fetch(`http://localhost:3001/tasks/${id}`, {
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'PATCH',
        body: JSON.stringify({ completed: !task.completed }),
      });
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }
      setAllTasks((prevTasks) =>
        prevTasks.map((task) =>
          task.id === id ? { ...task, completed: !task.completed } : task,
        ),
      );
    } catch (error) {
      setActionError(`The task status can't be changed`);
      console.error('Failed to update the task: ', error);
    } finally {
      setPendingIds((prev) => {
        return prev.filter((item) => {
          return item !== id;
        });
      });
    }
  };

  const addTask = async (
    event: React.SyntheticEvent<HTMLFormElement>,
    task: string,
    desc: string,
    priority: TaskPriorities,
  ) => {
    event.preventDefault();
    const title = task.trim();
    const description = desc.trim();
    if (
      !title ||
      !description ||
      isAdding ||
      title.length > 100 ||
      description.length > 500
    )
      return;

    setActionError(null);
    setIsAdding(true);

    try {
      const response = await fetch('http://localhost:3001/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId: 1,
          title,
          description,
          priority,
        }),
      });
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }
      const data = await response.json();
      setAllTasks((prevTasks) => {
        return [...prevTasks, data.task];
      });

      setNewTaskTitle('');
      setNewTaskDesc('');
      setPriority('medium');
    } catch (error) {
      setActionError(`The task can't be added`);
      console.error('Failed to add the task: ', error);
    } finally {
      setIsAdding(false);
    }
  };

  const updateTask = async (
    id: number,
    title: string,
    description: string,
    priority: TaskPriorities,
  ) => {
    if (pendingIds.includes(id)) {
      console.log(`Task already has a pending request`);
      return false;
    }

    setPendingIds((prev) => {
      return [...prev, id];
    });

    setActionError(null);
    try {
      const response = await fetch(`http://localhost:3001/tasks/${id}`, {
        headers: {
          'Content-Type': 'application/json',
        },
        method: 'PATCH',
        body: JSON.stringify({ title, description, priority }),
      });
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }
      const data = await response.json();
      setAllTasks((prevTasks) =>
        prevTasks.map((task) => (task.id === id ? data.updatedTask : task)),
      );
      return true;
    } catch (error) {
      setActionError('Failed to update the task');
      console.error('Failed to update the task: ', error);
      return false;
    } finally {
      setPendingIds((prev) => {
        return prev.filter((item) => {
          return item !== id;
        });
      });
    }
  };

  const deleteTask = async (id: number) => {
    if (pendingIds.includes(id)) {
      console.log(`Task already has a pending request`);
      return;
    }

    setActionError(null);
    setPendingIds((prev) => {
      return [...prev, id];
    });

    try {
      const response = await fetch(`http://localhost:3001/tasks/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }
      setAllTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
    } catch (error) {
      setActionError('Failed to delete the task');
      console.error('Failed to delete the task: ', error);
    } finally {
      setPendingIds((prev) => {
        return prev.filter((item) => {
          return item !== id;
        });
      });
    }
  };

  const filteredTasks = allTasks.filter((task) => {
    if (filter === 'all') {
      return true;
    }
    if (filter === 'active') {
      return !task.completed;
    }
    if (filter === 'completed') {
      return task.completed;
    }
  });

  const selectedProject = projects.find((project) => project.id === projectId);

  return (
    <div className="w-full max-w-[500px] flex flex-col gap-15 p-6">
      <div className="flex flex-col items-start gap-8">
        <div className="flex w-full flex-col gap-2">
          <div className="flex items-end justify-between">
            <Header title="All tasks" />
            <span>{`${completedTasks} of ${totalTasks} completed`}</span>
          </div>
          <p className="text-muted-foreground">
            Manage your work in one place.
          </p>
        </div>
        <form
          className="w-full flex flex-col items-end gap-4"
          onSubmit={(event) =>
            addTask(event, newTaskTitle, newTaskDesc, priority)
          }>
          <Input
            minLength={1}
            maxLength={100}
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Task"
            required
          />
          <Textarea
            minLength={1}
            maxLength={500}
            value={newTaskDesc}
            onChange={(e) => setNewTaskDesc(e.target.value)}
            placeholder="Description"
            required
          />
          <Select
            value={projectId === null ? null : String(projectId)}
            onValueChange={(value) => {
              if (value !== null) {
                setProjectId(Number(value));
              }
            }}>
            <SelectTrigger className="w-full capitalize">
              <SelectValue placeholder="Select a project">
                {selectedProject?.name}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Projects</SelectLabel>
                {projects.map((item) => {
                  return (
                    <SelectItem key={item.id} value={String(item.id)}>
                      {item.name}
                    </SelectItem>
                  );
                })}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Select
            value={priority}
            onValueChange={(value) => {
              if (value === 'low' || value === 'medium' || value === 'high') {
                setPriority(value);
              }
            }}>
            <SelectTrigger className="w-full capitalize">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Priority</SelectLabel>
                {priorityItems.map((item) => {
                  const displayItem =
                    item.charAt(0).toUpperCase() + item.slice(1);
                  return (
                    <SelectItem key={item} value={item}>
                      {displayItem}
                    </SelectItem>
                  );
                })}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Button
            type="submit"
            className="w-full px-4 py-5 cursor-pointer"
            variant="secondary"
            disabled={isAdding}>
            <Plus />
            {isAdding ? `Adding task...` : `Add task`}
          </Button>
        </form>
      </div>
      <div className="flex gap-5">
        {filterItems.map((item) => {
          const text = item.slice(0, 1).toUpperCase() + item.slice(1);
          let statistics = 0;
          switch (item) {
            case 'all':
              statistics = totalTasks;
              break;
            case 'active':
              statistics = activeTasks;
              break;
            case 'completed':
              statistics = completedTasks;
              break;
          }
          return (
            <div key={item} className="flex items-center">
              <Button
                onClick={() => setFilter(item)}
                variant={filter === item ? 'secondary' : 'ghost'}
                size="lg"
                className="cursor-pointer">
                {`${text} (${statistics})`}
              </Button>
              <span className="px-4 after:content-['·'] last:after:content-['']"></span>
            </div>
          );
        })}
      </div>

      <ul className="flex flex-col gap-6">
        {isLoading ? (
          <li>Loading tasks...</li>
        ) : error ? (
          <li className="text-red-500">{error}</li>
        ) : filteredTasks.length === 0 ? (
          filter === 'all' ? (
            <div className="flex flex-col items-center gap-4">
              <Clipboard size={35} />
              <h2 className="text-center">
                No tasks yet. <br />
                Add your first task.
              </h2>
            </div>
          ) : filter === 'active' ? (
            <div className="flex flex-col items-center gap-4">
              <Clipboard size={35} />
              <h2 className="text-center">No active tasks.</h2>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <Clipboard size={35} />
              <h2 className="text-center">No completed tasks yet.</h2>
            </div>
          )
        ) : (
          filteredTasks.map((item) => (
            <TaskItem
              key={item.id}
              onToggle={() => toggleTask(item.id)}
              onDelete={() => deleteTask(item.id)}
              title={item.title}
              description={item.description}
              priority={item.priority}
              completed={item.completed}
              isPending={pendingIds.includes(item.id)}
              priorityItems={priorityItems}
              onUpdate={(title, description, priority) =>
                updateTask(item.id, title, description, priority)
              }
            />
          ))
        )}
        {actionError && <li className="text-red-500">{actionError}</li>}
      </ul>
    </div>
  );
};

export default AllTasks;
