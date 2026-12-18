
using FurFresh_System.Data;
using FurFresh_System.Models;
using FurFresh_System.ViewModels;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FurFresh_System.Controllers
{
    [Authorize(Roles = "Admin")]
    public class GroomingServiceController : Controller
    {
        private readonly AppDbContext _db;

        public GroomingServiceController(AppDbContext db)
        {
            _db = db;
        }

        // DISPLAY SERVICES
        [HttpGet]
        public async Task<IActionResult> Index()
        {
            var services = await _db.GroomingServices
                .AsNoTracking()
                .OrderBy(s => s.ServiceName)
                .ToListAsync();

            return View(services);
        }

        // ADD SERVICE
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(
            GroomingServiceViewModel vm)
        {
            if (!ModelState.IsValid)
            {
                TempData["Error"] = string.Join(" ",
                    ModelState.Values
                        .SelectMany(v => v.Errors)
                        .Select(e => e.ErrorMessage));

                return RedirectToAction("Index");
            }

            var name = vm.ServiceName.Trim();

            bool exists = await _db.GroomingServices
                .AnyAsync(s => s.ServiceName == name);

            if (exists)
            {
                TempData["Error"] =
                    "A grooming service with this name already exists.";

                return RedirectToAction("Index");
            }

            var service = new GroomingService
            {
                ServiceName = name,
                ServiceFee = vm.ServiceFee,
                IsActive = true
            };

            _db.GroomingServices.Add(service);
            await _db.SaveChangesAsync();

            TempData["Success"] =
                "Grooming service added successfully.";

            return RedirectToAction("Index");
        }

        // EDIT SERVICE
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(
            GroomingServiceViewModel vm)
        {
            var service = await _db.GroomingServices
                .FindAsync(vm.ServiceId);

            if (service == null)
            {
                return NotFound();
            }

            if (!ModelState.IsValid)
            {
                TempData["Error"] = string.Join(" ",
                    ModelState.Values
                        .SelectMany(v => v.Errors)
                        .Select(e => e.ErrorMessage));

                return RedirectToAction("Index");
            }

            var name = vm.ServiceName.Trim();

            bool exists = await _db.GroomingServices
                .AnyAsync(s =>
                    s.ServiceName == name &&
                    s.ServiceId != vm.ServiceId);

            if (exists)
            {
                TempData["Error"] =
                    "A grooming service with this name already exists.";

                return RedirectToAction("Index");
            }

            service.ServiceName = name;
            service.ServiceFee = vm.ServiceFee;

            await _db.SaveChangesAsync();

            TempData["Success"] =
                "Grooming service updated successfully.";

            return RedirectToAction("Index");
        }

        // ACTIVATE OR DEACTIVATE SERVICE
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> SetAvailability(
            int ServiceId, bool IsActive)
        {
            var service = await _db.GroomingServices
                .FindAsync(ServiceId);

            if (service == null)
            {
                return NotFound();
            }

            service.IsActive = IsActive;

            await _db.SaveChangesAsync();

            TempData["Success"] = IsActive
                ? "Grooming service activated successfully."
                : "Grooming service deactivated successfully.";

            return RedirectToAction("Index");
        }
    }
}
