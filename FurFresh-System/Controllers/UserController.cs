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

        [HttpGet]
        [Authorize(Roles = Roles.Admin)]
        public async Task<IActionResult> Index(
    string? search,
    string? status)
        {
            var query = _db.Users
                .AsNoTracking()
                .Where(u => u.UserRole == Roles.PetOwner);

            // Search customers
            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim();

                query = query.Where(u =>
                    u.FullName.Contains(search) ||
                    u.Email.Contains(search) ||
                    u.ContactNumber.Contains(search));
            }

            // Filter by account status
            if (status == "Active")
            {
                query = query.Where(u => u.IsActive);
            }
            else if (status == "Inactive")
            {
                query = query.Where(u => !u.IsActive);
            }

            ViewBag.Search = search;
            ViewBag.Status = status;

            var customers = await query
                .OrderBy(u => u.FullName)
                .ToListAsync();

            return View(customers);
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
        [Authorize]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(
    int id, UserViewModel vm)
        {
            if (id != vm.UserId)
            {
                return BadRequest();
            }

            var user = await _db.Users.FindAsync(id);

            if (user == null)
            {
                return NotFound();
            }

            var currentUserId =
                User.FindFirstValue(ClaimTypes.NameIdentifier);

            bool isAdmin = User.IsInRole(Roles.Admin);

            // Customers can only edit their own profile
            if (!isAdmin &&
                currentUserId != user.UserId.ToString())
            {
                return Forbid();
            }

            // Administrators can manage customers
            // but cannot edit other administrator accounts
            if (isAdmin &&
                user.UserRole != Roles.PetOwner &&
                currentUserId != user.UserId.ToString())
            {
                return Forbid();
            }

            // Customers cannot change their email through this form
            if (!isAdmin)
            {
                vm.Email = user.Email;
                ModelState.Remove(nameof(vm.Email));
            }

            if (ModelState.IsValid)
            {
                var email = vm.Email.Trim();

                bool emailExists = await _db.Users.AnyAsync(u =>
                    u.Email == email &&
                    u.UserId != id);

                if (emailExists)
                {
                    ModelState.AddModelError(
                        nameof(vm.Email),
                        "This email address is already registered.");
                }
            }

            if (!ModelState.IsValid)
            {
                if (isAdmin)
                {
                    return View("Edit", vm);
                }

                return View(
                    "~/Views/Portal/Profile.cshtml", vm);
            }

            // Update permitted information only
            user.FullName = vm.FullName.Trim();
            user.Email = vm.Email.Trim();
            user.ContactNumber = vm.ContactNumber.Trim();

            await _db.SaveChangesAsync();

            TempData["Success"] =
                "Account information updated successfully.";

            if (isAdmin)
            {
                return RedirectToAction("Index");
            }

            return RedirectToAction("Profile", "Portal");
        }

        [HttpPost]
        [Authorize(Roles = Roles.Admin)]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Reactivate(int id)
        {
            var user = await _db.Users.FindAsync(id);

            if (user == null ||
                user.UserRole != Roles.PetOwner)
            {
                return NotFound();
            }

            user.IsActive = true;

            await _db.SaveChangesAsync();

            TempData["Success"] =
                "Customer account reactivated successfully.";

            return RedirectToAction("Index");
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        [Authorize(Roles = Roles.Admin)]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(int id)
        {
            var user = await _db.Users.FindAsync(id);

            if (user == null ||
                user.UserRole != Roles.PetOwner)
            {
                return NotFound();
            }

            // Check for active appointments
            bool hasActiveAppointments =
                await _db.Appointments.AnyAsync(a =>
                    a.UserId == id &&
                    (
                        a.BookingStatus == "Pending" ||
                        a.BookingStatus == "Confirmed" ||
                        a.BookingStatus == "In Progress"
                    ));

            if (hasActiveAppointments)
            {
                TempData["Error"] =
                    "Cannot deactivate a customer with active appointments.";

                return RedirectToAction("Index");
            }

            // Deactivate account without archiving pets
            user.IsActive = false;

            await _db.SaveChangesAsync();

            TempData["Success"] =
                "Customer account deactivated successfully.";

            return RedirectToAction("Index");

        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> SetCustomerStatus(
    int userId, bool isActive)
        {
            var customer = await _db.Users
                .FirstOrDefaultAsync(u =>
                    u.UserId == userId &&
                    u.UserRole == Roles.PetOwner);

            if (customer == null)
            {
                return NotFound(new
                {
                    message = "Customer not found."
                });
            }

            if (!isActive)
            {
                bool hasActiveBookings = await _db.Appointments
                    .AnyAsync(a =>
                        a.UserId == userId &&
                        (a.BookingStatus == "Pending" ||
                         a.BookingStatus == "Confirmed" ||
                         a.BookingStatus == "In Progress"));

                if (hasActiveBookings)
                {
                    return BadRequest(new
                    {
                        message = "Customer has active appointments."
                    });
                }
            }

            customer.IsActive = isActive;

            await _db.SaveChangesAsync();

            return Json(new
            {
                success = true,
                message = isActive
                    ? "Customer reactivated successfully."
                    : "Customer deactivated successfully."
            });
        }
    }
}