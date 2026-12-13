using FurFresh_System.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using FurFresh_System.Data;
using Microsoft.AspNetCore.Authorization;
using FurFresh_System.ViewModels;
using System.Security.Claims;

namespace FurFresh_System.Controllers
{
    [Authorize(Roles = "PetOwner,Admin")]  
    public class UserController : Controller
    {
        private readonly AppDbContext _db;
        public UserController(AppDbContext db)
        {
            _db = db;
        }
        private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        private bool isAdmin => User.IsInRole("Admin");
        private async Task<User?> GetAccessibleUser(int userId)
        {
            if (!isAdmin && userId != CurrentUserId)
            {
                return null;
            }
            var user = await _db.Users.FindAsync(userId);
            if (user == null || !user.IsActive)
            {
                return null;
            }
            return user;
        }

        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Index()
        {
            var users = await _db.Users
                .Where(u => u.IsActive && u.UserRole == Roles.PetOwner)
                .ToListAsync();
            return View(users);
        }
        public async Task<IActionResult> Details(int ? id)
        {
            var user = await GetAccessibleUser(id ?? CurrentUserId);
            if (user == null)
            {
                return NotFound();
            }
            return View(user);
        }

        [HttpGet]
        public async Task<IActionResult> Edit(int? id)
        {
            var user = await GetAccessibleUser(id ?? CurrentUserId);
            if (user == null)
            {
                return NotFound();
            }
            return View(new UserViewModel
            {
                UserId = user.UserId,
                FullName = user.FullName,
                Email = user.Email,
                ContactNumber = user.ContactNumber
            });
        }
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit (int Id, UserViewModel vm)
        {
            if (Id != vm.UserId)
            {
                return BadRequest();
            }
            var user = await GetAccessibleUser(Id);
            if (user == null)
            {
                return NotFound();
            }
            if (!ModelState.IsValid)
            {
                return View(vm);
            }

            var email = vm.Email.Trim().ToLower();
            bool emailExists = await _db.Users.AnyAsync(u => u.Email == email && u.UserId != Id);
            if (emailExists)
            {
                ModelState.AddModelError("Email", "A user with this email already exists.");
                return View(vm);
            }
            user.FullName = vm.FullName.Trim();
            user.Email = vm.Email.Trim().ToLower();
            user.ContactNumber = vm.ContactNumber.Trim();
            _db.Users.Update(user);
            await _db.SaveChangesAsync();
            return RedirectToAction("Details", new { id = user.UserId });
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(int id)
        {
            if (id == CurrentUserId)
            {
                return BadRequest("You cannot delete your own account.");

            }

            var user = await GetAccessibleUser(id);
            if (user == null)
            {
                return NotFound();
            } 

            user.IsActive = false;

            var pets = await _db.Pets.Where(p => p.UserId == id).ToListAsync();
            foreach (var pet in pets)
            {
                pet.IsArchived = true;
            }

            _db.Users.Update(user);
            _db.Pets.UpdateRange(pets);
            await _db.SaveChangesAsync();
            return RedirectToAction("Index");
        }
    }
}