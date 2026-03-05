using TaskFlow.Models;

namespace TaskFlow.Services;

public interface ITaskService  
{
    List<TaskItem> GetAll();        
    TaskItem? GetById(int id);       
    TaskItem Create(TaskItem task);    
    TaskItem? Update(TaskItem task);  
    bool Delete(int id);               
}

public class TaskServices : ITaskService
{
    private readonly List<TaskItem> _tasks = new();
    private int _nextId = 1;

    public List<TaskItem> GetAll()
    {
        return _tasks;
    }

    public TaskItem? GetById(int id)
    {
        return _tasks.FirstOrDefault(t => t.Id == id);
    }

    public TaskItem Create(TaskItem task)
    {
        task.Id = _nextId++;

        var today = DateTime.Today;
        var taskDate = task.Date.Date;

        if (taskDate < today)
        {
            task.Status = "pending";
        }
        else
        {
            task.Status = "active";
        }

        task.IsCompleted = false;
        _tasks.Add(task);
        return task;
    }

    public TaskItem? Update(TaskItem task)
    {
        var existing = GetById(task.Id);
        if (existing == null) return null;

        existing.Title = task.Title;
        existing.Date = task.Date;
        existing.IsCompleted = task.IsCompleted;

        if (existing.IsCompleted)
        {
            existing.Status = "completed";
        }
        else
        {
            var today = DateTime.Today;
            var taskDate = existing.Date.Date;

            if (taskDate < today)
            {
                existing.Status = "pending";
            }
            else
            {
                existing.Status = "active";
            }
        }

        return existing;
    }

    public bool Delete(int id)
    {
        var task = GetById(id);
        if (task == null) return false;

        return _tasks.Remove(task);
    }
}