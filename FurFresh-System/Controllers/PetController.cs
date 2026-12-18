using System.Security.Claims;
using FurFresh_System.Data;
using FurFresh_System.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using FurFresh_System.ViewModels;

namespace FurFresh_System.Controllers
{
    [Authorize(Roles = "PetOwner,Admin")]
    public class PetController : Controller
    {
        private readonly AppDbContext _db;
        public PetController(AppDbContext db)
        {
            _db = db;
        }

        private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        private bool isAdmin => User.IsInRole("Admin");

        private async Task<Pet?> GetOwnedPet(int petId)
        {
            var pet = await _db.Pets.FindAsync(petId);
            if (pet == null || pet.IsArchived || (!isAdmin && pet.UserId != CurrentUserId))
            {
                return null;
            }
            return pet;
        }

        public async Task<IActionResult> Index(string? petName, string? breed, string? size, string? customerName)
        {
            var query = _db.Pets
                .Include(p => p.User)
                .Where(p => !p.IsArchived);

            // Ownership first: owners only see their own pets
            if (!isAdmin)
            {
                query = query.Where(p => p.UserId == CurrentUserId);
            }

            if (!string.IsNullOrWhiteSpace(petName))
            {
                query = query.Where(p => p.PetName.Contains(petName.Trim()));
            }

            if (!string.IsNullOrWhiteSpace(breed))
            {
                query = query.Where(p => p.Breed.Contains(breed.Trim()));
            }

            if (!string.IsNullOrWhiteSpace(size))
            {
                query = query.Where(p => p.PetSize == size.Trim());
            }

            if (isAdmin && !string.IsNullOrWhiteSpace(customerName))
            {
                query = query.Where(p => p.User!.FullName.Contains(customerName.Trim()));
            }

            ViewData["PetName"] = petName;
            ViewData["Breed"] = breed;
            ViewData["Size"] = size;
            ViewData["CustomerName"] = customerName;

            var pets = await query.OrderBy(p => p.PetName).ToListAsync();
            return View(pets);
        }

        [Authorize(Roles = "PetOwner")]
        [HttpGet]
        public IActionResult Create()
        {
            return View((new PetViewModel()));
        }

        [Authorize(Roles = "PetOwner")]
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Create(PetViewModel vm)
        {
            // Validate submitted information
            if (!ModelState.IsValid)
            {
                TempData["Error"] = string.Join(" ",
                    ModelState.Values
                        .SelectMany(v => v.Errors)
                        .Select(e => e.ErrorMessage));

                return RedirectToAction("Pets", "Portal");
            }

            // Create the pet record
            var pet = new Pet
            {
                UserId = CurrentUserId,
                PetName = vm.PetName.Trim(),
                PetType = vm.PetType,
                Breed = vm.PetBreed.Trim(),
                PetSize = vm.PetSize.Trim(),
                GroomingNotes = vm.GroomingNotes?.Trim(),
                IsArchived = false
            };
            await _db.Pets.AddAsync(pet);
            await _db.SaveChangesAsync();

            TempData["Success"] = "Pet registered successfully.";

            return RedirectToAction("Pets", "Portal");
        }

        public async Task<IActionResult> Details(int PetId)
        {
            var pet = await GetOwnedPet(PetId);
            if (pet == null)
            {
                return NotFound();
            }
            return View(pet);
        }

        [HttpGet]
        public async Task<IActionResult> Edit(int PetId)
        {
            var pet = await GetOwnedPet(PetId);
            if (pet == null)
            {
                return NotFound();
            }
            var vm = new PetViewModel
            {
                PetId = pet.PetId,
                PetName = pet.PetName,
                PetType = pet.PetType,
                PetBreed = pet.Breed,
                PetSize = pet.PetSize,
                GroomingNotes = pet.GroomingNotes
            };
            return View(vm);
        }


        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Edit(int PetId, PetViewModel vm)
        {
            if (PetId != vm.PetId)
            {
                return BadRequest();
            }

            var pet = await GetOwnedPet(PetId);

            if (pet == null)
            {
                return NotFound();
            }

            if (!ModelState.IsValid)
            {
                TempData["Error"] = string.Join(" ",
                    ModelState.Values
                        .SelectMany(v => v.Errors)
                        .Select(e => e.ErrorMessage));

                if (User.IsInRole("PetOwner"))
                {
                    return RedirectToAction("Pets", "Portal");
                }

                return RedirectToAction("Index");
            }

            pet.PetName = vm.PetName.Trim();
            pet.PetType = vm.PetType;
            pet.Breed = vm.PetBreed.Trim();
            pet.PetSize = vm.PetSize.Trim();
            pet.GroomingNotes = vm.GroomingNotes?.Trim();

            await _db.SaveChangesAsync();

            TempData["Success"] = "Pet details updated successfully.";

            if (User.IsInRole("PetOwner"))
            {
                return RedirectToAction("Pets", "Portal");
            }

            return RedirectToAction("Index");
        }



        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Delete(int PetId)
        {
            var pet = await GetOwnedPet(PetId);

            if (pet == null)
            {
                return NotFound();
            }

            bool hasActiveAppointments =
                await _db.Appointments.AnyAsync(a =>
                    a.PetId == PetId &&
                    (a.BookingStatus == "Pending" ||
                     a.BookingStatus == "Confirmed" ||
                     a.BookingStatus == "In Progress"));

            if (hasActiveAppointments)
            {
                TempData["Error"] =
                    "Cannot archive a pet with active appointments.";

            if (User.IsInRole("PetOwner"))
                {
                    return RedirectToAction("Pets", "Portal");
                }

                return RedirectToAction(nameof(Index));
            }

            pet.IsArchived = true;

            await _db.SaveChangesAsync();

            TempData["Success"] = "Pet archived successfully.";

            if (User.IsInRole("PetOwner"))
            {
                return RedirectToAction("Pets", "Portal");
            }

            return RedirectToAction(nameof(Index));
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> ArchivePet(int petId)
        {
            var pet = await _db.Pets.FindAsync(petId);

            if (pet == null || pet.IsArchived)
            {
                return NotFound(new
                {
                    message = "Pet not found."
                });
            }

            bool hasActiveBookings = await _db.Appointments
                .AnyAsync(a =>
                    a.PetId == petId &&
                    (a.BookingStatus == "Pending" ||
                     a.BookingStatus == "Confirmed" ||
                     a.BookingStatus == "In Progress"));

            if (hasActiveBookings)
            {
                return BadRequest(new
                {
                    message = "This pet has active appointments."
                });
            }

            pet.IsArchived = true;

            await _db.SaveChangesAsync();

            return Json(new
            {
                success = true,
                message = "Pet archived successfully."
            });
        }

    }
}