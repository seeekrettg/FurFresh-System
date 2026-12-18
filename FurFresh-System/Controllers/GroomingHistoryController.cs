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

        // Admin marks an appointment as Completed.
        // The status change and the history row are saved together in one SaveChanges call,
        // so an appointment can never be completed without being logged.
        [Authorize(Roles = "Admin")]
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Complete(int appointmentId, string? staffNotes)
        {
            var appointment = await _db.Appointments.FindAsync(appointmentId);
            if (appointment == null)
            {
                return NotFound();
            }

            if (appointment.BookingStatus == "Completed" || appointment.BookingStatus == "Cancelled")
            {
                return BadRequest("This appointment is already closed.");
            }

            bool alreadyLogged = await _db.GroomingHistories
                .AnyAsync(h => h.AppointmentId == appointmentId);
            if (alreadyLogged)
            {
                return BadRequest("This session was already logged.");
            }

            appointment.BookingStatus = "Completed";

            _db.GroomingHistories.Add(new GroomingHistory
            {
                AppointmentId = appointment.AppointmentId,
                PetId = appointment.PetId,
                ServiceId = appointment.ServiceId,
                SessionDate = appointment.BookingDate.Date + appointment.BookingTime,
                Status = "Completed",
                StaffNotes = staffNotes?.Trim()
            });

            await _db.SaveChangesAsync();

            return RedirectToAction(nameof(Index), new { petId = appointment.PetId });
        }
    }
}