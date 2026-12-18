using FurFresh_System.Data;
using FurFresh_System.Models;
using FurFresh_System.ViewModels;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Hosting;
using System.Globalization;
using System.Data;

namespace FurFresh_System.Controllers
{
    [Authorize(Roles = Roles.PetOwner)]
    public class PortalController : Controller
    {
        private readonly AppDbContext _db;
        private readonly IWebHostEnvironment _environment;

        public PortalController(
            AppDbContext db,
            IWebHostEnvironment environment)
        {
            _db = db;
            _environment = environment;
        }

        private int CurrentUserId =>
            int.Parse(User.FindFirstValue(
                ClaimTypes.NameIdentifier)!);

        private static readonly TimeSpan[] BookingSlots =
             Enumerable.Range(9, 9)
                 .Select(hour => TimeSpan.FromHours(hour))
                 .ToArray();

        private static DateTime PhilippineNow =>
            DateTime.UtcNow.AddHours(8);

        public IActionResult Index()
        {
            return RedirectToAction(nameof(Dashboard));
        }

        [HttpGet]
        public async Task<IActionResult> Dashboard()
        {
            var userId = CurrentUserId;

            ViewBag.CustomerName = User.Identity?.Name;

            var pets = await _db.Pets
                .AsNoTracking()
                .Where(p => p.UserId == userId &&
                            !p.IsArchived)
                .OrderBy(p => p.PetName)
                .ToListAsync();

            var bookings = await (
                from a in _db.Appointments.AsNoTracking()
                join p in _db.Pets
                    on a.PetId equals p.PetId
                join s in _db.GroomingServices
                    on a.ServiceId equals s.ServiceId

                where a.UserId == userId

                select new
                {
                    p.PetName,
                    p.PetType,
                    s.ServiceName,
                    a.BookingDate,
                    a.BookingTime,
                    a.BookingStatus
                }
            ).ToListAsync();

            var now = PhilippineNow;

            var upcoming = bookings
                .Where(a =>
                    a.BookingDate.Date.Add(a.BookingTime) > now &&
                    (a.BookingStatus == "Pending" ||
                     a.BookingStatus == "Confirmed"))
                .OrderBy(a => a.BookingDate)
                .ThenBy(a => a.BookingTime)
                .ToList();

            ViewBag.DashboardPets = pets.Select(p => (
                Name: p.PetName,
                Species: p.PetType,
                Details: $"{p.Breed} • {p.PetSize}"
            )).ToArray();

            ViewBag.RecentBookings = bookings
                .OrderByDescending(a => a.BookingDate)
                .ThenByDescending(a => a.BookingTime)
                .Take(5)
                .Select(a => (
                    Date: a.BookingDate.ToString("MMM dd, yyyy"),
                    Service: $"{a.PetName} • {a.ServiceName}",
                    Status: a.BookingStatus
                )).ToArray();

            ViewBag.UpcomingAppointments = upcoming
                .Select(a => (
                    Species: a.PetType,
                    Service: $"{a.PetName} • {a.ServiceName}",
                    Date: a.BookingDate.Date
                        .Add(a.BookingTime)
                        .ToString("MMM dd, yyyy • h:mm tt"),
                    Status: a.BookingStatus
                )).ToArray();

            ViewBag.BannerState = upcoming.FirstOrDefault()
                ?.BookingStatus.ToLowerInvariant() ?? "none";

            return View();
        }

        private IQueryable<Pet> ArchivedPets() =>
            _db.Pets.Where(p => p.UserId == CurrentUserId && p.IsArchived);

        private IQueryable<Pet> DeletablePets() =>
            ArchivedPets().Where(p =>
                !_db.Appointments.Any(a => a.PetId == p.PetId) &&
                !_db.GroomingHistories.Any(h => h.PetId == p.PetId));

        [HttpGet]
        public async Task<IActionResult> Pets(bool archived = false)
        {
            var owned = _db.Pets.AsNoTracking().Where(p => p.UserId == CurrentUserId);
            var pets = await owned.Where(p => p.IsArchived == archived)
                .OrderBy(p => p.PetName)
                .ToListAsync();

            var otherCount = await owned.CountAsync(p => p.IsArchived != archived);
            var deletable = archived
                ? await DeletablePets().Select(p => p.PetId).ToHashSetAsync()
                : new HashSet<int>();
            return View(new MyPetsViewModel(pets, archived, otherCount, deletable));
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> RestorePet(int petId)
        {
            var restored = await ArchivedPets().Where(p => p.PetId == petId)
                .ExecuteUpdateAsync(update => update.SetProperty(p => p.IsArchived, false));
            if (restored == 0) return NotFound();

            TempData["Success"] = "Pet restored to your active pets.";
            return RedirectToAction(nameof(Pets));
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeletePetPermanently(int petId)
        {
            // Check ownership, archive state and all history in the DELETE itself.
            var deleted = await DeletablePets().Where(p => p.PetId == petId)
                .ExecuteDeleteAsync();
            if (deleted == 1)
                TempData["Success"] = "Pet permanently deleted.";
            else
                TempData["Error"] = "Only archived pets without booking or grooming history can be deleted.";

            return RedirectToAction(nameof(Pets), new { archived = true });
        }

        [HttpGet]
        public async Task<IActionResult> Profile()
        {
            var user = await _db.Users
                .AsNoTracking()
                .FirstOrDefaultAsync(u =>
                    u.UserId == CurrentUserId &&
                    u.IsActive);

            if (user == null)
            {
                return NotFound();
            }

            var vm = new UserViewModel
            {
                UserId = user.UserId,
                FullName = user.FullName,
                Email = user.Email,
                ContactNumber = user.ContactNumber
            };

            return View(vm);
        }

        [HttpGet]
        public async Task<IActionResult> Bookings()
        {
            var bookings = await (
                from appointment in _db.Appointments.AsNoTracking()

                join pet in _db.Pets
                    on appointment.PetId equals pet.PetId

                join service in _db.GroomingServices
                    on appointment.ServiceId equals service.ServiceId

                where appointment.UserId == CurrentUserId

                orderby appointment.BookingDate descending,
                        appointment.BookingTime descending

                select new AppointmentListViewModel
                {
                    AppointmentId = appointment.AppointmentId,

                    PetName = pet.PetName,
                    PetType = pet.PetType,
                    PetBreed = pet.Breed,
                    PetSize = pet.PetSize,

                    ServiceName = service.ServiceName,

                    BookingDate = appointment.BookingDate,
                    BookingTime = appointment.BookingTime,

                    BookingStatus = appointment.BookingStatus,

                    PackagePrice = appointment.BookedPrice,

                    ReferenceNumber = appointment.ReferenceNumber,

                    AdminRemarks = appointment.AdminRemarks,

                    HasPaymentProof =
                        appointment.PaymentProofUrl != null,

                    AddOns = _db.AppointmentAddOns
                        .Where(a =>
                            a.AppointmentId ==
                            appointment.AppointmentId)
                        .Select(a => new AppointmentAddOnViewModel
                        {
                            AddOnName = a.AddOnName,
                            BookedPrice = a.BookedPrice
                        })
                        .ToList()
                }
            ).ToListAsync();

            foreach (var booking in bookings)
            {
                booking.AddOnCount = booking.AddOns.Count;

                booking.AddOnTotal = booking.AddOns
                    .Sum(a => a.BookedPrice);

                booking.PaymentProofUrl = booking.HasPaymentProof
                    ? Url.Action(
                        nameof(ViewPaymentProof),
                        new { appointmentId = booking.AppointmentId })
                    : null;
            }

            return View(bookings);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> CancelBooking(
            int BookingId,
            string? Reason,
            string? Details)
        {
            var allowedReasons = new[]
            {
        "Schedule conflict",
        "Pet is unwell",
        "Transportation issue",
        "Other"
    };

            if (string.IsNullOrWhiteSpace(Reason) ||
                !allowedReasons.Contains(Reason))
            {
                TempData["Error"] =
                    "Please select a valid cancellation reason.";

                return RedirectToAction(nameof(Bookings));
            }

            if (Details != null && Details.Length > 500)
            {
                TempData["Error"] =
                    "Cancellation details cannot exceed 500 characters.";

                return RedirectToAction(nameof(Bookings));
            }

            var now = DateTime.UtcNow.AddHours(8);
            var today = now.Date;
            var currentTime = now.TimeOfDay;
            var userId = CurrentUserId;

            var updated = await _db.Appointments
                .Where(a =>
                    a.AppointmentId == BookingId &&
                    a.UserId == userId &&
                    (a.BookingStatus == "Pending" ||
                     a.BookingStatus == "Confirmed") &&
                    (a.BookingDate.Date > today ||
                     (a.BookingDate.Date == today &&
                      a.BookingTime > currentTime)))
                .ExecuteUpdateAsync(setters => setters
                    .SetProperty(
                        a => a.BookingStatus,
                        "Cancelled")
                    .SetProperty(
                        a => a.CancellationReason,
                        Reason)
                    .SetProperty(
                        a => a.CancellationDetails,
                        Details == null ? null : Details.Trim())
                    .SetProperty(
                        a => a.CancelledAt,
                        DateTime.UtcNow));

            if (updated == 0)
            {
                TempData["Error"] =
                    "This appointment cannot be cancelled.";

                return RedirectToAction(nameof(Bookings));
            }

            TempData["Success"] =
                "Your appointment has been successfully cancelled.";

            return RedirectToAction(nameof(Bookings));
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> RescheduleBooking(
    int BookingId,
    DateTime? NewDate,
    string? NewTimeSlot,
    string? Note)
        {
            var now = DateTime.UtcNow.AddHours(8);

            // Validate date and time
            if (!NewDate.HasValue ||
                string.IsNullOrWhiteSpace(NewTimeSlot))
            {
                TempData["Error"] =
                    "Please select a new date and time.";

                return RedirectToAction(nameof(Bookings));
            }

            // Convert selected time
            var formats = new[]
            {
        "hh:mm tt",
        "h:mm tt",
        "HH:mm"
    };

            if (!DateTime.TryParseExact(
                NewTimeSlot.Trim(),
                formats,
                CultureInfo.InvariantCulture,
                DateTimeStyles.None,
                out var parsedTime))
            {
                TempData["Error"] = "Invalid time slot.";

                return RedirectToAction(nameof(Bookings));
            }

            var newDate = NewDate.Value.Date;
            var newTime = parsedTime.TimeOfDay;

            // Validate business hours
            if (!BookingSlots.Contains(newTime))
            {
                TempData["Error"] =
                    "Please select a valid appointment time.";

                return RedirectToAction(nameof(Bookings));
            }

            // Prevent past schedules
            if (newDate.Add(newTime) <= now)
            {
                TempData["Error"] =
                    "Please select a future date and time.";

                return RedirectToAction(nameof(Bookings));
            }

            // Validate optional note
            if (Note != null && Note.Length > 500)
            {
                TempData["Error"] =
                    "Notes cannot exceed 500 characters.";

                return RedirectToAction(nameof(Bookings));
            }

            // Prevent conflicting reservations
            await using var transaction =
                await _db.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            try
            {
                var userId = CurrentUserId;

                // Validate appointment ownership
                var appointment = await _db.Appointments
                    .FirstOrDefaultAsync(a =>
                        a.AppointmentId == BookingId &&
                        a.UserId == userId);

                if (appointment == null)
                {
                    TempData["Error"] =
                        "Appointment not found.";

                    return RedirectToAction(nameof(Bookings));
                }

                // Validate appointment status
                if (appointment.BookingStatus != "Pending" &&
                    appointment.BookingStatus != "Confirmed")
                {
                    TempData["Error"] =
                        "This appointment cannot be rescheduled.";

                    return RedirectToAction(nameof(Bookings));
                }

                // Prevent rescheduling past appointments
                if (appointment.BookingDate.Date
                    .Add(appointment.BookingTime) <= now)
                {
                    TempData["Error"] =
                        "Past appointments cannot be rescheduled.";

                    return RedirectToAction(nameof(Bookings));
                }

                // Prevent selecting the same schedule
                if (appointment.BookingDate.Date == newDate &&
                    appointment.BookingTime == newTime)
                {
                    TempData["Error"] =
                        "Please select a different schedule.";

                    return RedirectToAction(nameof(Bookings));
                }

                // Check availability
                var occupied = await _db.Appointments
                    .AnyAsync(a =>
                        a.AppointmentId != BookingId &&
                        a.BookingDate.Date == newDate &&
                        a.BookingTime == newTime &&
                        a.BookingStatus != "Cancelled");

                if (occupied)
                {
                    TempData["Error"] =
                        "This time slot is no longer available.";

                    return RedirectToAction(nameof(Bookings));
                }

                // Update existing appointment
                appointment.BookingDate = newDate;
                appointment.BookingTime = newTime;
                appointment.RescheduleNote = Note?.Trim();
                appointment.RescheduledAt = DateTime.UtcNow;

                await _db.SaveChangesAsync();

                await transaction.CommitAsync();

                TempData["Success"] =
                    "Your appointment has been successfully rescheduled.";
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();

                System.Diagnostics.Debug.WriteLine(ex);

                TempData["Error"] =
                    "Unable to reschedule. Please try again.";
            }

            return RedirectToAction(nameof(Bookings));
        }   


        [HttpGet]
        public async Task<IActionResult> BookAppointment()
        {
            var pets = await _db.Pets
                .AsNoTracking()
                .Where(p =>
                    p.UserId == CurrentUserId &&
                    !p.IsArchived &&
                    (p.PetType == "Dog" || p.PetType == "Cat"))
                .OrderBy(p => p.PetName)
                .ToListAsync();

            var prices = await (
                from service in _db.GroomingServices
                join price in _db.GroomingServicePrices
                    on service.ServiceId equals price.ServiceId
                where service.IsActive &&
                      price.Price > 0 &&
                      (service.ServiceType == "Package" ||
                       service.ServiceType == "AddOn")
                select new
                {
                    service.ServiceId,
                    service.ServiceName,
                    service.PetType,
                    service.ServiceType,
                    price.PetSize,
                    price.Price
                }
            ).ToListAsync();

            ViewBag.BookingPrices = prices.Select(p => (
                ServiceId: p.ServiceId,
                Name: p.ServiceName,
                PetType: p.PetType,
                ServiceType: p.ServiceType,
                PetSize: p.PetSize,
                Price: p.Price
            )).ToList();

            return View(pets);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> ConfirmBooking(
    AppointmentViewModel vm)

        {
            if (!vm.AgreeToPolicies)
            {
                TempData["Error"] =
                    "You must agree to the Grooming Pawlicies before booking an appointment.";

                return RedirectToAction(nameof(BookAppointment));
            }

            IActionResult BookingError(string message)
            {
                TempData["Error"] = message;

                return RedirectToAction(nameof(BookAppointment));
            }

            // 1. Validate submitted information
            if (!ModelState.IsValid)
            {
                return BookingError(
                    "Please complete all required booking information.");
            }

            var bookingDate = vm.BookingDate!.Value.Date;
            var bookingTime = vm.BookingTime!.Value;

            // 2. Validate booking schedule
            if (bookingDate.Add(bookingTime) <= PhilippineNow)
            {
                return BookingError(
                    "Please select a future date and time.");
            }

            if (!BookingSlots.Contains(bookingTime))
            {
                return BookingError(
                    "Invalid booking time.");
            }

            // 3. Validate payment reference
            var reference = vm.ReferenceNumber.Trim();

            if (string.IsNullOrWhiteSpace(reference))
            {
                return BookingError(
                    "Payment reference number is required.");
            }

            // 4. Validate optional payment proof
            var proof = vm.PaymentProof;
            string? extension = null;

            if (proof != null)
            {
                extension = Path.GetExtension(proof.FileName)
                    .ToLowerInvariant();

                if (proof.Length <= 0 ||
                    proof.Length > 5 * 1024 * 1024)
                {
                    return BookingError(
                        "Payment proof must not exceed 5 MB.");
                }

                if (extension != ".jpg" &&
                    extension != ".jpeg" &&
                    extension != ".png")
                {
                    return BookingError(
                        "Only JPG and PNG files are allowed.");
                }

                // Verify basic file signature
                using var stream = proof.OpenReadStream();

                var header = new byte[8];
                int bytesRead = await stream.ReadAsync(
                    header.AsMemory(0, header.Length));

                bool isJpeg =
                    bytesRead >= 3 &&
                    header[0] == 0xFF &&
                    header[1] == 0xD8 &&
                    header[2] == 0xFF;

                bool isPng =
                    bytesRead >= 8 &&
                    header.SequenceEqual(new byte[]
                    {
                137, 80, 78, 71, 13, 10, 26, 10
                    });

                if ((extension == ".png" && !isPng) ||
                    (extension != ".png" && !isJpeg))
                {
                    return BookingError(
                        "Invalid payment proof file.");
                }
            }

            string? savedFilePath = null;

            await using var transaction =
                await _db.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            try
            {
                // 5. Validate pet ownership
                var pet = await _db.Pets
                    .FirstOrDefaultAsync(p =>
                        p.PetId == vm.PetId &&
                        p.UserId == CurrentUserId &&
                        !p.IsArchived);

                if (pet == null)
                {
                    return BookingError(
                        "Selected pet was not found.");
                }

                if (pet.PetType != "Dog" &&
                    pet.PetType != "Cat")
                {
                    return BookingError(
                        "Invalid pet type.");
                }

                // 6. Retrieve actual package price
                var package = await (
                    from service in _db.GroomingServices
                    join price in _db.GroomingServicePrices
                        on service.ServiceId equals price.ServiceId

                    where service.ServiceId == vm.ServiceId &&
                          service.IsActive &&
                          service.ServiceType == "Package" &&
                          (service.PetType == pet.PetType ||
                           service.PetType == "Both") &&
                          price.PetSize == pet.PetSize &&
                          price.Price > 0

                    select new
                    {
                        service.ServiceId,
                        service.ServiceName,
                        price.Price
                    }
                ).FirstOrDefaultAsync();

                if (package == null)
                {
                    return BookingError(
                        "Selected package is unavailable.");
                }

                // 7. Retrieve actual add-on prices
                var selectedIds = vm.AddOnIds
                    .Distinct()
                    .ToList();

                var addOns = await (
                    from service in _db.GroomingServices
                    join price in _db.GroomingServicePrices
                        on service.ServiceId equals price.ServiceId

                    where selectedIds.Contains(service.ServiceId) &&
                          service.IsActive &&
                          service.ServiceType == "AddOn" &&
                          (service.PetType == pet.PetType ||
                           service.PetType == "Both") &&
                          price.PetSize == pet.PetSize &&
                          price.Price > 0

                    select new
                    {
                        service.ServiceId,
                        service.ServiceName,
                        price.Price
                    }
                ).ToListAsync();

                if (addOns.Count != selectedIds.Count)
                {
                    return BookingError(
                        "One or more selected add-ons are unavailable.");
                }

                // 8. Prevent double booking
                bool slotTaken = await _db.Appointments
                    .AnyAsync(a =>
                        a.BookingDate == bookingDate &&
                        a.BookingTime == bookingTime &&
                        a.BookingStatus != "Cancelled");

                if (slotTaken)
                {
                    return BookingError(
                        "This time slot is already occupied.");
                }

                // 9. Prevent duplicate payment references
                bool referenceUsed = await _db.Appointments
                    .AnyAsync(a =>
                        a.ReferenceNumber == reference);

                if (referenceUsed)
                {
                    return BookingError(
                        "This payment reference has already been used.");
                }

                // 10. Store payment proof privately
                string? fileName = null;

                if (proof != null)
                {
                    var folder = Path.Combine(
                        _environment.ContentRootPath,
                        "PrivateUploads",
                        "PaymentProofs");

                    Directory.CreateDirectory(folder);

                    fileName =
                        Guid.NewGuid().ToString("N") + extension;

                    savedFilePath = Path.Combine(
                        folder, fileName);

                    using var fileStream = new FileStream(
                        savedFilePath,
                        FileMode.CreateNew);

                    await proof.CopyToAsync(fileStream);
                }

                // 11. Create appointment
                var appointment = new Appointment   
                {
                    AgreedToPolicies = vm.AgreeToPolicies,
                    PoliciesAcceptedAt = DateTime.UtcNow,

                    UserId = CurrentUserId,
                    PetId = pet.PetId,
                    ServiceId = package.ServiceId,

                    BookingDate = bookingDate,
                    BookingTime = bookingTime,

                    BookedPrice = package.Price,
                    BookingStatus = "Pending",

                    ReferenceNumber = reference,
                    PaymentProofUrl = fileName,

                    SpecialNote = vm.SpecialNote?.Trim(),
                };

                _db.Appointments.Add(appointment);

                await _db.SaveChangesAsync();

                // 12. Save selected add-ons
                foreach (var addOn in addOns)
                {
                    _db.AppointmentAddOns.Add(
                        new AppointmentAddOn
                        {
                            AppointmentId =
                                appointment.AppointmentId,

                            ServiceId = addOn.ServiceId,

                            AddOnName = addOn.ServiceName,

                            BookedPrice = addOn.Price
                        });
                }

                await _db.SaveChangesAsync();

                await transaction.CommitAsync();
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();

                if (savedFilePath != null &&
                    System.IO.File.Exists(savedFilePath))
                {
                    System.IO.File.Delete(savedFilePath);
                }

                HttpContext.RequestServices
                    .GetRequiredService<ILogger<PortalController>>()
                    .LogError(ex, "Appointment submission failed.");

                return BookingError(
                    "Unable to save your appointment. Please try again.");
            }

            TempData["Success"] =
                "Appointment submitted successfully! " +
                "Your deposit is pending verification.";

            return RedirectToAction(nameof(Bookings));
        }

        [HttpGet]
        [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
        public async Task<IActionResult> ViewPaymentProof(
    int appointmentId)
        {
            var appointment = await _db.Appointments
                .AsNoTracking()
                .FirstOrDefaultAsync(a =>
                    a.AppointmentId == appointmentId &&
                    a.UserId == CurrentUserId);

            if (appointment == null ||
                string.IsNullOrWhiteSpace(appointment.PaymentProofUrl))
            {
                return NotFound();
            }

            var fileName = Path.GetFileName(
                appointment.PaymentProofUrl);

            var filePath = Path.Combine(
                _environment.ContentRootPath,
                "PrivateUploads",
                "PaymentProofs",
                fileName);

            if (!System.IO.File.Exists(filePath))
            {
                return NotFound();
            }

            var extension = Path.GetExtension(fileName)
                .ToLowerInvariant();

            var contentType = extension switch
            {
                ".jpg" => "image/jpeg",
                ".jpeg" => "image/jpeg",
                ".png" => "image/png",
                _ => null
            };

            if (contentType == null)
            {
                return BadRequest();
            }

            return PhysicalFile(filePath, contentType);
        }

        [HttpGet]
        public async Task<IActionResult> GetGroomingServices(int petId)
        {
            var pet = await _db.Pets
                .AsNoTracking()
                .FirstOrDefaultAsync(p =>
                    p.PetId == petId &&
                    p.UserId == CurrentUserId &&
                    !p.IsArchived);

            if (pet == null)
                return NotFound();

            if (pet.PetType != "Dog" && pet.PetType != "Cat")
                return BadRequest("Invalid pet type.");

            var services = await (
                from service in _db.GroomingServices
                join price in _db.GroomingServicePrices
                    on service.ServiceId equals price.ServiceId
                where service.IsActive &&
                      service.ServiceType == "Package" &&
                      (service.PetType == pet.PetType ||
                       service.PetType == "Both") &&
                      price.PetSize == pet.PetSize &&
                      price.Price > 0
                orderby price.Price
                select new
                {
                    serviceId = service.ServiceId,
                    serviceName = service.ServiceName,
                    petType = pet.PetType,
                    petSize = pet.PetSize,
                    price = price.Price
                }
            ).ToListAsync();

            return Json(services);
        }


        [HttpGet]
        public async Task<IActionResult> GetGroomingAddOns(int petId)
        {
            var pet = await _db.Pets
                .AsNoTracking()
                .FirstOrDefaultAsync(p =>
                    p.PetId == petId &&
                    p.UserId == CurrentUserId &&
                    !p.IsArchived);

            if (pet == null)
                return NotFound();

            if (pet.PetType != "Dog" && pet.PetType != "Cat")
                return BadRequest("Invalid pet type.");

            var addOns = await (
                from service in _db.GroomingServices
                join price in _db.GroomingServicePrices
                    on service.ServiceId equals price.ServiceId
                where service.IsActive &&
                      service.ServiceType == "AddOn" &&
                      (service.PetType == pet.PetType ||
                       service.PetType == "Both") &&
                      price.PetSize == pet.PetSize &&
                      price.Price > 0
                orderby service.ServiceId
                select new
                {
                    addOnId = service.ServiceId,
                    addOnName = service.ServiceName,
                    price = price.Price
                }
            ).ToListAsync();

            return Json(addOns);
        }

        [HttpGet]
        public async Task<IActionResult> GetAvailableSlots(DateTime date)
        {
            if (date.Date < PhilippineNow.Date)
            {
                return BadRequest("You cannot book a past date.");
            }

            var occupiedSlots = await _db.Appointments
                .AsNoTracking()
                .Where(a =>
                    a.BookingDate == date.Date &&
                    a.BookingStatus != "Cancelled")
                .Select(a => a.BookingTime)
                .ToListAsync();

            var slots = BookingSlots.Select(time => new
            {
                value = time.ToString(@"hh\:mm"),
                label = DateTime.Today.Add(time)
                    .ToString("h:mm tt"),

                available =
                    date.Date.Add(time) > PhilippineNow &&
                    !occupiedSlots.Contains(time)
            });

            return Json(slots);
        }

        public IActionResult UserPage()
        {
            return View();
        }

    }
}
