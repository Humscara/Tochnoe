namespace TaskFlow.Models;

public class TaskItem
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public bool IsCompleted { get; set; }
    public string Status { get; set; } = "active"; 
}