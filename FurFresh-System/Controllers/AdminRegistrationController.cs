using System.Security.Claims;
using FurFresh_System.Data;
using FurFresh_System.Models;
using FurFresh_System.ViewModels;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FurFresh_System.Controllers;

[Authorize(Roles = Roles.Admin)]
[ValidateAntiForgeryToken]
public class AdminRegistrationController(AppDbContext db,
    IPasswordHasher<User> hasher) : Controller
{
    private Task<bool> IsAdminAsync(int id) =>
        db.Users.AnyAsync(u => u.UserId == id && u.IsActive && u.UserRole == Roles.Admin);

    [HttpPost]
    public async Task<IActionResult> Create([FromForm] RegisterViewModel vm)
    {
        if (!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) || !await IsAdminAsync(id))
            return Forbid();

        if (!ModelState.IsValid)
            return BadRequest(new { message = ModelState.Values.SelectMany(v => v.Errors).First().ErrorMessage });

        var email = vm.Email.Trim().ToLowerInvariant();
        var password = vm.Password;
        if (email.Length > 254 || password.Length > 256 || !password.Any(char.IsUpper) ||
            !password.Any(char.IsLower) || !password.Any(char.IsDigit) ||
            !password.Any(c => !char.IsLetterOrDigit(c) && !char.IsWhiteSpace(c)))
            return BadRequest(new { message = "Check your email length and password requirements." });

        if (await db.Users.AnyAsync(u => u.Email == email))
            return Conflict(new { message = "This email address is already registered." });

        var admin = new User { FullName = vm.FullName.Trim(), Email = email,
            ContactNumber = vm.PhoneNumber, UserRole = Roles.Admin };
        admin.PasswordHash = hasher.HashPassword(admin, password);
        db.Users.Add(admin);
        try
        {
            await db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (ex.InnerException is Microsoft.Data.SqlClient.SqlException { Number: 2601 or 2627 })
        {
            return Conflict(new { message = "This email address is already registered." });
        }
        return Json(new { success = true });
    }
}
