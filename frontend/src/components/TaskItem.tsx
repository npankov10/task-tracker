import { Circle, CircleCheck, Pencil, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from './ui/badge';
import { useState } from 'react';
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
import type { TaskPriorities } from './AllTasks';
import { Field, FieldLabel } from './ui/field';
import { Button } from './ui/button';

type TaskItemProps = {
  title: string;
  priority: TaskPriorities;
  description: string;
  completed: boolean;
  isPending: boolean;
  priorityItems: TaskPriorities[];
  onToggle: () => void;
  onDelete: () => void;
  onUpdate: (
    title: string,
    description: string,
    priority: TaskPriorities,
  ) => Promise<boolean>;
};

const TaskItem = ({
  title,
  priority,
  description,
  completed,
  isPending,
  priorityItems,
  onToggle,
  onDelete,
  onUpdate,
}: TaskItemProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPriority, setEditPriority] = useState<TaskPriorities | null>(null);
  const displayPriority = priority.charAt(0).toUpperCase() + priority.slice(1);

  const startEditing = () => {
    setEditTitle(title);
    setEditDescription(description);
    setEditPriority(priority);
    setIsEditing(true);
  };

  const hasChanges =
    editTitle !== title ||
    editDescription !== description ||
    editPriority !== priority;

  const isValid = editTitle.trim() !== '';

  const handleSave = async () => {
    if (!hasChanges || !isValid || isPending || editPriority === null) {
      return;
    }
    const result = await onUpdate(editTitle, editDescription, editPriority);
    if (result) {
      setIsEditing(false);
    }
  };

  return (
    <li className="flex justify-between">
      {isEditing ? (
        <div
          className={cn(
            'flex flex-col gap-4 transition-all duration-300 ease-in-out',
            isEditing && 'w-full',
          )}>
          <Field>
            <FieldLabel htmlFor="input-title" className="text-muted-foreground">
              Title
            </FieldLabel>
            <Input
              id="input-title"
              minLength={1}
              maxLength={100}
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Task"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="input-title" className="text-muted-foreground">
              Description
            </FieldLabel>
            <Textarea
              minLength={1}
              maxLength={500}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Description"
              required
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="input-title" className="text-muted-foreground">
              Priority
            </FieldLabel>
            <Select
              value={editPriority}
              onValueChange={(value) => {
                if (value === 'low' || value === 'medium' || value === 'high') {
                  setEditPriority(value);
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
          </Field>
          <div className="flex justify-between">
            <div className="">
              <Button
                onClick={() => setIsEditing(false)}
                className="cursor-pointer"
                variant="outline">
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                className="cursor-pointer disabled:cursor-not-allowed"
                variant="secondary"
                disabled={!hasChanges || !isValid || isPending}>
                Save
              </Button>
            </div>
            <button
              disabled={isPending}
              onClick={onDelete}
              className={cn(
                isPending && 'disabled:opacity-50 disabled:cursor-not-allowed',
              )}>
              <Trash2 className="cursor-pointer duration-200 hover:text-destructive" />
            </button>
          </div>
        </div>
      ) : (
        <div
          className={cn(
            'cursor-pointer flex items-start gap-2',
            isPending && 'disabled:opacity-50 disabled:cursor-not-allowed',
          )}>
          <button
            onClick={onToggle}
            disabled={isPending}
            className={cn(
              'cursor-pointer flex items-start gap-2',
              isPending && 'disabled:opacity-50 disabled:cursor-not-allowed',
            )}>
            {completed ? (
              <CircleCheck className="text-green-700" />
            ) : (
              <Circle />
            )}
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
      )}

      {!isEditing && (
        <div className="flex gap-2">
          <button
            onClick={startEditing}
            disabled={isPending}
            className={cn(
              isPending && 'disabled:opacity-50 disabled:cursor-not-allowed',
              'cursor-pointer duration-200 hover:text-green-400',
            )}>
            <Pencil />
          </button>
          <button
            disabled={isPending}
            onClick={onDelete}
            className={cn(
              isPending && 'disabled:opacity-50 disabled:cursor-not-allowed',
            )}>
            <Trash2 className="cursor-pointer duration-200 hover:text-destructive" />
          </button>
        </div>
      )}
    </li>
  );
};

export default TaskItem;
