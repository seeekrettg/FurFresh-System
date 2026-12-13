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

        public async Task<IActionResult> Index()
        {
            var pets = await _db.Pets
                .Where(p => !p.IsArchived && (isAdmin || p.UserId == CurrentUserId))
                .OrderBy(p => p.PetName)
                .ToListAsync();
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
            if (!ModelState.IsValid)
            {
                return View(vm);
            }

            var pet = new Pet
            {
                UserId = CurrentUserId,
                PetName = vm.PetName.Trim(),
                Breed = vm.PetBreed.Trim(),
                PetSize = vm.PetSize.Trim(),

                GroomingNotes = vm.GroomingNotes?.Trim(),
            };
            await _db.Pets.AddAsync(pet);
            await _db.SaveChangesAsync();
            return RedirectToAction("Index");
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
                return View(vm);
            }
            pet.PetName = vm.PetName.Trim();
            pet.Breed = vm.PetBreed.Trim();
            pet.PetSize = vm.PetSize.Trim();
            pet.GroomingNotes = vm.GroomingNotes?.Trim();
            _db.Pets.Update(pet);
            await _db.SaveChangesAsync();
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
            pet.IsArchived = true;
            _db.Pets.Update(pet);
            await _db.SaveChangesAsync();
            return RedirectToAction("Index");
        }

    }
}