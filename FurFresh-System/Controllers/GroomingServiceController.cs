using FurFresh_System.Data;
using FurFresh_System.ViewModels;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Data;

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

        [HttpGet]
        public IActionResult Index()
        {
            return RedirectToAction("Dashboard", "Admin");
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Save(
            ServiceManagementViewModel vm)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(new
                {
                    message = "Please provide valid service information."
                });
            }

            vm.ServiceName = vm.ServiceName.Trim();

            if (string.IsNullOrWhiteSpace(vm.ServiceName))
            {
                return BadRequest(new
                {
                    message = "Service name is required."
                });
            }

            if (vm.ServiceType == "Package" &&
                vm.PetType == "Both")
            {
                return BadRequest(new
                {
                    message = "Select Dog or Cat for grooming packages."
                });
            }

            if (vm.PetType == "Cat" &&
                (vm.XLPrice.HasValue || vm.XXLPrice.HasValue))
            {
                return BadRequest(new
                {
                    message = "Cat services cannot have XL or XXL prices."
                });
            }

            var prices = new Dictionary<string, decimal?>
            {
                ["Small"] = vm.SmallPrice,
                ["Medium"] = vm.MediumPrice,
                ["Large"] = vm.LargePrice,
                ["XL"] = vm.XLPrice,
                ["XXL"] = vm.XXLPrice
            };

            var validPrices = prices
                .Where(p => p.Value.HasValue)
                .ToDictionary(p => p.Key, p => p.Value!.Value);

            if (validPrices.Count == 0)
            {
                return BadRequest(new
                {
                    message = "Enter at least one service price."
                });
            }

            if (validPrices.Values.Any(p =>
                p <= 0 ||
                p > 99999999.99m ||
                decimal.Round(p, 2) != p))
            {
                return BadRequest(new
                {
                    message = "Prices must be positive and have at most two decimal places."
                });
            }

            await using var transaction =
                await _db.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            try
            {
                bool duplicate = await _db.GroomingServices
                    .AnyAsync(s =>
                        s.ServiceId != vm.ServiceId &&
                        s.ServiceName == vm.ServiceName &&
                        s.ServiceType == vm.ServiceType &&
                        s.PetType == vm.PetType);

                if (duplicate)
                {
                    return BadRequest(new
                    {
                        message = "This service already exists."
                    });
                }

                GroomingService service;

                if (vm.ServiceId == 0)
                {
                    service = new GroomingService
                    {
                        ServiceName = vm.ServiceName,
                        ServiceType = vm.ServiceType,
                        PetType = vm.PetType,
                        ServiceFee = validPrices.Values.Min(),
                        IsActive = true
                    };

                    _db.GroomingServices.Add(service);

                    await _db.SaveChangesAsync();
                }
                else
                {
                    var existing = await _db.GroomingServices
                        .FindAsync(vm.ServiceId);

                    if (existing == null)
                    {
                        return NotFound(new
                        {
                            message = "Service not found."
                        });
                    }

                    service = existing;

                    if (service.ServiceType != vm.ServiceType ||
                        service.PetType != vm.PetType)
                    {
                        return BadRequest(new
                        {
                            message = "Service type and pet type cannot be changed. Create a new service instead."
                        });
                    }

                    service.ServiceName = vm.ServiceName;
                    service.ServiceFee = validPrices.Values.Min();
                }

                var existingPrices =
                    await _db.GroomingServicePrices
                        .Where(p => p.ServiceId == service.ServiceId)
                        .ToListAsync();

                foreach (var price in existingPrices)
                {
                    if (validPrices.TryGetValue(
                        price.PetSize, out decimal amount))
                    {
                        price.Price = amount;
                    }
                    else
                    {
                        _db.GroomingServicePrices.Remove(price);
                    }
                }

                foreach (var price in validPrices)
                {
                    bool exists = existingPrices.Any(p =>
                        p.PetSize == price.Key);

                    if (!exists)
                    {
                        _db.GroomingServicePrices.Add(
                            new GroomingServicePrice
                            {
                                ServiceId = service.ServiceId,
                                PetSize = price.Key,
                                Price = price.Value
                            });
                    }
                }

                await _db.SaveChangesAsync();
                await transaction.CommitAsync();

                return Json(new
                {
                    success = true,
                    message = vm.ServiceId == 0
                        ? "Service created successfully."
                        : "Service updated successfully."
                });
            }
            catch (Exception)
            {
                await transaction.RollbackAsync();

                return StatusCode(500, new
                {
                    message = "Unable to save the service."
                });
            }
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> SetAvailability(
            int serviceId,
            bool isActive)
        {
            var service = await _db.GroomingServices
                .FindAsync(serviceId);

            if (service == null)
            {
                return NotFound(new
                {
                    message = "Service not found."
                });
            }

            service.IsActive = isActive;

            await _db.SaveChangesAsync();

            return Json(new
            {
                success = true,
                message = isActive
                    ? "Service activated successfully."
                    : "Service deactivated successfully."
            });
        }
    }
}