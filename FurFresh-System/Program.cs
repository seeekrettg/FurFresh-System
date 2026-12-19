
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using FurFresh_System.Data;
using FurFresh_System.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllersWithViews();
builder.Services.AddSingleton<DashboardChanges>();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection"))
        // Migrate() runs this callback under the EF migration lock.
        .UseSeeding((context, _) => GroomingServiceSeeder.SeedIfEmpty((AppDbContext)context)));

builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();

// Authentication and cookie security
builder.Services.AddAuthentication(
    CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.LoginPath = "/Account/Login";
        options.AccessDeniedPath = "/Account/AccessDenied";

        // Session expiration
        options.ExpireTimeSpan = TimeSpan.FromHours(2);
        options.SlidingExpiration = true;

        // NEW: Secure authentication cookies
        options.Cookie.Name = "FurFresh.Auth";
        options.Cookie.HttpOnly = true;
        options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
        options.Cookie.SameSite = SameSiteMode.Lax;

        // NEW: Validate authenticated accounts
        options.Events.OnValidatePrincipal = async context =>
        {
            var userIdClaim = context.Principal?
                .FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out int userId))
            {
                context.RejectPrincipal();

                await context.HttpContext.SignOutAsync(
                    CookieAuthenticationDefaults.AuthenticationScheme);

                return;
            }

            var db = context.HttpContext.RequestServices
                .GetRequiredService<AppDbContext>();

            var user = await db.Users
                .AsNoTracking()
                .FirstOrDefaultAsync(u => u.UserId == userId);

            // Reject deleted, deactivated, or role-changed accounts
            if (user == null ||
                !user.IsActive ||
                user.UserRole != context.Principal?
                    .FindFirst(ClaimTypes.Role)?.Value)
            {
                context.RejectPrincipal();

                await context.HttpContext.SignOutAsync(
                    CookieAuthenticationDefaults.AuthenticationScheme);
            }
        };
    });

var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();  
app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();

app.Use(async (context, next) =>
{
    if (HttpMethods.IsPost(context.Request.Method))
    {
        var changes = context.RequestServices.GetRequiredService<DashboardChanges>();
        context.Response.OnCompleted(() =>
        {
            if (context.Response.StatusCode is >= 200 and < 400)
                changes.Notify();
            return Task.CompletedTask;
        });
    }
    await next();
});

app.MapStaticAssets();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}")
    .WithStaticAssets();

// Database initialization
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider
        .GetRequiredService<AppDbContext>();

    var hasher = scope.ServiceProvider
        .GetRequiredService<IPasswordHasher<User>>();

    db.Database.Migrate();

    // Existing admin initialization
    // We will secure this in Step 1.10
    if (!db.Users.Any(u => u.UserRole == Roles.Admin))
    {
        var admin = new User
        {
            FullName = "Admin",
            Email = "admin@furfresh.com",
            ContactNumber = "09000000000",
            UserRole = Roles.Admin
        };

        admin.PasswordHash =
            hasher.HashPassword(admin, "Admin1234!");

        db.Users.Add(admin);
        db.SaveChanges();
    }
}

app.Run();
