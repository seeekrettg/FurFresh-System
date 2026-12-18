using System.Security.Claims;
using FurFresh_System.Data;
using FurFresh_System.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FurFresh_System.Controllers
{
    [Authorize(Roles = "PetOwner,Admin")]
    public class GroomingHistoryController : Controller
    {
        private readonly AppDbContext _db;

        public GroomingHistoryController(AppDbContext db)
        {
            _db = db;
        }

        private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        private bool isAdmin => User.IsInRole("Admin");

        // A pet's past grooming sessions.
        // Owners can only see their own pets; the Admin can see any pet.
        public async Task<IActionResult> Index(int petId)
        {
            var pet = await _db.Pets.FindAsync(petId);
            if (pet == null || (!isAdmin && pet.UserId != CurrentUserId))
            {
                return NotFound();
            }

            ViewData["PetId"] = pet.PetId;
            ViewData["PetName"] = pet.PetName;

            var history = await _db.GroomingHistories
                .Include(h => h.Service)
                .Where(h => h.PetId == petId)
                .OrderByDescending(h => h.SessionDate)
                .ToListAsync();

            return View(history);
        }               
    }
}