using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FurrFresh_System.Data;
using FurrFresh_System.Models;
using FurrFresh_System.ViewModels;

namespace FurrFresh_System.Controllers
{
    public class AccountController : Controller
    {
        private readonly AppDbContext _db;
        private readonly IPasswordHasher<User> _hasher;

        public AccountController(AppDbContext db, IPasswordHasher<User> hasher)
        {
            _db = db;
            _hasher = hasher;
        }

        [HttpGet]
        public IActionResult Register()
        {
            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Register(RegisterViewModel vm)
        {
            if (!ModelState.IsValid)
            {
                return View(vm);
            }

            var email = vm.Email.Trim().ToLower();

            bool emailExists = await _db.Users.AnyAsync(u => u.Email == email);
            if (emailExists)
            {
                ModelState.AddModelError("Email", "Email is already registered.");
                return View(vm);
            }

            var user = new User
            {
                FullName = vm.FullName.Trim(),
                Email = email,
                ContactNumber = vm.ContactNumber.Trim(),
                UserRole = Roles.PetOwner
            };

            user.PasswordHash = _hasher.HashPassword(user, vm.Password);

            _db.Users.Add(user);
            await _db.SaveChangesAsync();

            return RedirectToAction("Index", "Home");
        }
    }
}