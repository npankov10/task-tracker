import { Circle, CircleCheck, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type TaskItemProps = {
  title: string;
  completed: boolean;
  isPending: boolean;
  onToggle: () => void;
  onDelete: () => void;
};

const TaskItem = ({
  title,
  completed,
  isPending,
  onToggle,
  onDelete,
}: TaskItemProps) => {
  return (
    <li className="flex justify-between">
      <button
        onClick={onToggle}
        disabled={isPending}
        className={cn(
          'cursor-pointer flex gap-2',
          completed && 'line-through',
          isPending && 'disabled:opacity-50 disabled:cursor-not-allowed',
        )}>
        {completed ? <CircleCheck /> : <Circle />}
        <span>{title}</span>
      </button>
      <button
        disabled={isPending}
        onClick={onDelete}
        className={cn(
          isPending && 'disabled:opacity-50 disabled:cursor-not-allowed',
        )}>
        <Trash2 className="cursor-pointer duration-200 hover:text-destructive" />
      </button>
    </li>
  );
};

export default TaskItem;
