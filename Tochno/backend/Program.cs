using TaskFlow.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new() { Title = "TaskFlow API", Version = "v1" });
});

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", p =>
        p.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod());
});

builder.Services.AddSingleton<ITaskService, TaskServices>();

var app = builder.Build();

app.UseDefaultFiles();  
app.UseStaticFiles();   

app.UseSwagger();
app.UseSwaggerUI();

app.UseCors("AllowAll");

app.MapControllers();

app.MapGet("/", () => Results.Redirect("/index.html"));

Console.WriteLine("=".PadRight(50, '='));
Console.WriteLine("🚀 TaskFlow API запущен!");
Console.WriteLine("=".PadRight(50, '='));
Console.WriteLine("📌 API: http://localhost:7001");
Console.WriteLine("📚 Swagger: http://localhost:7001/swagger");
Console.WriteLine("🌐 Web App: http://localhost:7001");
Console.WriteLine("=".PadRight(50, '='));

app.Run();