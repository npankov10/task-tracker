import { Circle, CircleCheck, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';

type TaskItemProps = {
  title: string;
  priority: string;
  description: string;
  completed: boolean;
  isPending: boolean;
  onToggle: () => void;
  onDelete: () => void;
};

const TaskItem = ({
  title,
  priority,
  description,
  completed,
  isPending,
  onToggle,
  onDelete,
}: TaskItemProps) => {
  const displayPriority = priority.charAt(0).toUpperCase() + priority.slice(1);

  return (
    <li className="flex justify-between">
      <div
        onClick={onToggle}
        className={cn(
          'cursor-pointer flex items-start gap-2',
          isPending && 'disabled:opacity-50 disabled:cursor-not-allowed',
        )}>
        <button
          disabled={isPending}
          className={cn(
            'cursor-pointer flex items-start gap-2',
            isPending && 'disabled:opacity-50 disabled:cursor-not-allowed',
          )}>
          {completed ? <CircleCheck className="text-green-700" /> : <Circle />}
        </button>

        <div className="flex flex-col items-start">
          <h3 className={cn('text-xl', completed && 'line-through')}>
            {title}
          </h3>
          <div className="flex flex-col">
            <p className="text-sm">{description}</p>
            <Badge
              className={cn(
                priority === 'high'
                  ? 'bg-red-700'
                  : priority === 'medium'
                    ? 'bg-orange-700'
                    : 'bg-green-700',
              )}>
              {displayPriority}
            </Badge>
          </div>
        </div>
      </div>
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
