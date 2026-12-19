
using FurFresh_System.Data;
using FurFresh_System.Models;
using FurFresh_System.ViewModels;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Data;
using System.Security.Claims;
using System.Text.RegularExpressions;

namespace FurFresh_System.Controllers
{
    [Authorize(Roles = "Admin")]
    public class AdminController : Controller
    {
        private readonly AppDbContext _db;
        private readonly IPasswordHasher<User> _hasher;

        public AdminController(
            AppDbContext db,
            IPasswordHasher<User> hasher)
        {
            _db = db;
            _hasher = hasher;
        }

        [HttpGet]
        public async Task DashboardEvents([FromServices] DashboardChanges changes, CancellationToken cancellation)
        {
            Response.ContentType = "text/event-stream";
            Response.Headers.CacheControl = "no-cache, no-store";
            Response.Headers["X-Accel-Buffering"] = "no";
            var pending = changes.Next;
            try
            {
                await Response.WriteAsync("data: ready\n\n", cancellation);
                await Response.Body.FlushAsync(cancellation);
                while (!cancellation.IsCancellationRequested)
                {
                    try
                    {
                        await pending.WaitAsync(TimeSpan.FromSeconds(20), cancellation);
                        pending = changes.Next;
                        await Response.WriteAsync("data: changed\n\n", cancellation);
                    }
                    catch (TimeoutException)
                    {
                        await Response.WriteAsync(": keepalive\n\n", cancellation);
                    }
                    await Response.Body.FlushAsync(cancellation);
                }
            }
            catch (OperationCanceledException) when (cancellation.IsCancellationRequested)
            {
                // Leaving the dashboard closes the event stream.
            }
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> SaveGroomer(int? id, string? name, string? previousName)
        {
            name = name?.Trim();
            if (string.IsNullOrEmpty(name) || name.Length > 60)
                return BadRequest(new { message = "Enter a groomer name of up to 60 characters." });
            try
            {
                if (id.HasValue)
                {
                    var updated = await _db.Groomers
                        .Where(g => g.GroomerId == id && g.IsActive && g.Name == previousName)
                        .ExecuteUpdateAsync(update => update.SetProperty(g => g.Name, name));
                    if (updated == 0)
                        return Conflict(new { message = "This groomer changed. Refresh and try again." });
                }
                else
                {
                    _db.Groomers.Add(new Groomer { Name = name });
                    await _db.SaveChangesAsync();
                }
            }
            catch (Exception ex) when (ex.GetBaseException() is Microsoft.Data.SqlClient.SqlException { Number: 2601 or 2627 })
            {
                return Conflict(new { message = "A groomer with this name already exists." });
            }
            return Json(new { success = true });
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> RemoveGroomer(int id, string previousName)
        {
            await using var tx = await _db.Database.BeginTransactionAsync(IsolationLevel.Serializable);
            var active = _db.Groomers.Where(g => g.IsActive);
            if (await active.CountAsync() <= 1)
                return Conflict(new { message = "Keep at least one groomer available." });
            var removed = await active.Where(g => g.GroomerId == id && g.Name == previousName)
                .ExecuteUpdateAsync(update => update.SetProperty(g => g.IsActive, false));
            if (removed == 0)
                return Conflict(new { message = "This groomer changed. Refresh and try again." });
            await tx.CommitAsync();
            return Json(new { success = true });
        }

        // ADMIN INDEX
        [HttpGet]
        public IActionResult Index()
        {
            return RedirectToAction(nameof(Dashboard));
        }

        // DISPLAY ADMIN LOGIN PAGE
        [AllowAnonymous]
        [HttpGet]
        public IActionResult Login()
        {
            if (User.Identity?.IsAuthenticated == true &&
                User.IsInRole(Roles.Admin))
            {
                return RedirectToAction(nameof(Dashboard));
            }

            return View(new LoginViewModel());
        }

        // PROCESS ADMIN LOGIN
        [AllowAnonymous]
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Login(LoginViewModel vm)
        {
            if (!ModelState.IsValid)
            {
                return View(vm);
            }

            var email = vm.Email.Trim().ToLower();

            var user = await _db.Users
                .FirstOrDefaultAsync(u =>
                    u.Email == email &&
                    u.UserRole == Roles.Admin &&
                    u.IsActive);

            // CHECK ADMIN ACCOUNT
            if (user == null)
            {
                ModelState.AddModelError(
                    "", "Invalid admin email or password.");

                return View(vm);
            }

            // VERIFY PASSWORD
            var result = _hasher.VerifyHashedPassword(
                user,
                user.PasswordHash,
                vm.Password);

            if (result == PasswordVerificationResult.Failed)
            {
                ModelState.AddModelError(
                    "", "Invalid admin email or password.");

                return View(vm);
            }

            // CREATE AUTHENTICATION CLAIMS
            var claims = new List<Claim>
            {
                new Claim(
                    ClaimTypes.NameIdentifier,
                    user.UserId.ToString()),

                new Claim(
                    ClaimTypes.Name,
                    user.FullName),

                new Claim(
                    ClaimTypes.Email,
                    user.Email),

                new Claim(
                    ClaimTypes.Role,
                    user.UserRole)
            };

            var identity = new ClaimsIdentity(
                claims,
                CookieAuthenticationDefaults.AuthenticationScheme);

            // REMEMBER ME
            var authProperties = new AuthenticationProperties
            {
                IsPersistent = vm.RememberMe,

                ExpiresUtc = vm.RememberMe
                    ? DateTimeOffset.UtcNow.AddDays(7)
                    : DateTimeOffset.UtcNow.AddHours(2),

                AllowRefresh = true
            };

            // SIGN IN ADMIN
            await HttpContext.SignInAsync(
                CookieAuthenticationDefaults.AuthenticationScheme,
                new ClaimsPrincipal(identity),
                authProperties);

            return RedirectToAction(nameof(Dashboard));
        }

        // ADMIN DASHBOARD
        [HttpGet]
        public IActionResult Dashboard()
        {
            return View();
        }

        [HttpGet]
        public async Task<IActionResult> Appointments(
    string? search,
    string? status,
    DateTime? date)
        {
            var query =
                from a in _db.Appointments.AsNoTracking()
                join u in _db.Users on a.UserId equals u.UserId
                join p in _db.Pets on a.PetId equals p.PetId
                join s in _db.GroomingServices
                    on a.ServiceId equals s.ServiceId

                select new AdminAppointmentViewModel
                {
                    AppointmentId = a.AppointmentId,

                    CustomerName = u.FullName,
                    ContactNumber = u.ContactNumber,

                    PetName = p.PetName,
                    PetType = p.PetType,
                    PetSize = p.PetSize,

                    ServiceName = s.ServiceName,

                    BookingDate = a.BookingDate,
                    BookingTime = a.BookingTime,
                    BookingStatus = a.BookingStatus,

                    ReferenceNumber = a.ReferenceNumber,

                    HasPaymentProof =
                        a.PaymentProofUrl != null &&
                        a.PaymentProofUrl != "",

                    PackagePrice = a.BookedPrice,

                    AddOnTotal = _db.AppointmentAddOns
                        .Where(x =>
                            x.AppointmentId == a.AppointmentId)
                        .Sum(x => (decimal?)x.BookedPrice) ?? 0,

                    SpecialNote = a.SpecialNote,
                    AdminRemarks = a.AdminRemarks
                };

            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim();

                query = query.Where(a =>
                    a.CustomerName.Contains(search) ||
                    a.PetName.Contains(search) ||
                    a.ServiceName.Contains(search) ||
                    a.ReferenceNumber.Contains(search));
            }

            if (!string.IsNullOrWhiteSpace(status) &&
                status != "All")
            {
                query = query.Where(a =>
                    a.BookingStatus == status);
            }

            if (date.HasValue)
            {
                query = query.Where(a =>
                    a.BookingDate.Date == date.Value.Date);
            }

            ViewBag.Search = search;
            ViewBag.Status = status;
            ViewBag.Date = date?.ToString("yyyy-MM-dd");

            var appointments = await query
                .OrderBy(a => a.BookingDate)
                .ThenBy(a => a.BookingTime)
                .ToListAsync();

            return View(appointments);
        }

        [HttpGet]
        public async Task<IActionResult> GetPaymentProof(
    int appointmentId)
        {
            var appointment = await _db.Appointments
                .AsNoTracking()
                .FirstOrDefaultAsync(a =>
                    a.AppointmentId == appointmentId);

            if (appointment == null ||
                string.IsNullOrWhiteSpace(
                    appointment.PaymentProofUrl))
            {
                return NotFound();
            }

            var environment = HttpContext.RequestServices
                .GetRequiredService<IWebHostEnvironment>();

            var fileName = Path.GetFileName(
                appointment.PaymentProofUrl);

            var path = Path.Combine(
                environment.ContentRootPath,
                "PrivateUploads",
                "PaymentProofs",
                fileName);

            if (!System.IO.File.Exists(path))
            {
                return NotFound();
            }

            var contentType = Path.GetExtension(fileName)
                .ToLowerInvariant() switch
            {
                ".jpg" => "image/jpeg",
                ".jpeg" => "image/jpeg",
                ".png" => "image/png",
                ".webp" => "image/webp",
                _ => null
            };

            if (contentType == null)
            {
                return BadRequest();
            }

            Response.Headers["Cache-Control"] = "no-store";

            return PhysicalFile(path, contentType);
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> UpdateAppointmentStatus(
            int appointmentId,
            string newStatus,
            string? adminRemarks,
            bool paymentVerified = false)
        {
            adminRemarks = adminRemarks?.Trim();

            if (adminRemarks != null && adminRemarks.Length > 500)
            {
                return BadRequest(new
                {
                    message = "Remarks cannot exceed 500 characters."
                });
            }

            await using var transaction =
                await _db.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            try
            {
                var appointment = await _db.Appointments
                    .FindAsync(appointmentId);

                if (appointment == null)
                {
                    return NotFound(new
                    {
                        message = "Appointment not found."
                    });
                }

                string currentStatus = appointment.BookingStatus;

                // Allow saving remarks without changing status.
                if (currentStatus == newStatus)
                {
                    appointment.AdminRemarks = adminRemarks;

                    await _db.SaveChangesAsync();
                    await transaction.CommitAsync();

                    return Json(new
                    {
                        success = true,
                        message = "Remarks saved successfully."
                    });
                }

                bool validTransition =
                     (currentStatus == "Pending" &&
                         (newStatus == "Confirmed" ||
                          newStatus == "Cancelled")) ||

                     (currentStatus == "Confirmed" &&
                         (newStatus == "In Progress" ||
                          newStatus == "Completed" ||
                          newStatus == "Cancelled")) ||

                     (currentStatus == "In Progress" &&
                         newStatus == "Completed");

                if (!validTransition)
                {
                    return BadRequest(new
                    {
                        message = "Invalid appointment status transition."
                    });
                }

                // Verify deposit before confirming.
                if (newStatus == "Confirmed")
                {
                    if (!paymentVerified ||
                        string.IsNullOrWhiteSpace(
                            appointment.ReferenceNumber))
                    {
                        return BadRequest(new
                        {
                            message = "Verify the deposit before confirming."
                        });
                    }

                    if (!int.TryParse(
                        User.FindFirstValue(ClaimTypes.NameIdentifier),
                        out int adminId))
                    {
                        return Unauthorized();
                    }

                    appointment.PaymentVerifiedAt = DateTime.UtcNow;
                    appointment.PaymentVerifiedBy = adminId;
                }

                // Record cancellation.
                if (newStatus == "Cancelled")
                {
                    if (string.IsNullOrWhiteSpace(adminRemarks))
                    {
                        return BadRequest(new
                        {
                            message = "Provide a cancellation reason."
                        });
                    }

                    appointment.CancellationReason =
                        "Cancelled by administrator";

                    appointment.CancellationDetails = adminRemarks;
                    appointment.CancelledAt = DateTime.UtcNow;
                }

                // Automatically create grooming history.
                if (newStatus == "Completed")
                {
                    bool alreadyLogged =
                        await _db.GroomingHistories.AnyAsync(h =>
                            h.AppointmentId == appointmentId);

                    if (alreadyLogged)
                    {
                        return BadRequest(new
                        {
                            message = "Grooming history already exists."
                        });
                    }

                    _db.GroomingHistories.Add(new GroomingHistory
                    {
                        AppointmentId = appointment.AppointmentId,
                        PetId = appointment.PetId,
                        ServiceId = appointment.ServiceId,
                        SessionDate = DateTime.UtcNow.AddHours(8),
                        Status = "Completed",
                        StaffNotes = adminRemarks ??
                            appointment.AdminRemarks
                    });
                }

                appointment.BookingStatus = newStatus;

                if (adminRemarks != null)
                {
                    appointment.AdminRemarks = adminRemarks;
                }

                await _db.SaveChangesAsync();
                await transaction.CommitAsync();

                return Json(new
                {
                    success = true,
                    message = $"Appointment updated to {newStatus}."
                });
            }
            catch (Exception)
            {
                await transaction.RollbackAsync();

                return StatusCode(500, new
                {
                    message = "Unable to save appointment changes."
                });
            }
        }

        [HttpGet]
        [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
        public async Task<IActionResult> GetDashboardData()
        {
            var bookings = await (
                from a in _db.Appointments.AsNoTracking()
                join u in _db.Users
                    on a.UserId equals u.UserId
                join p in _db.Pets
                    on a.PetId equals p.PetId
                join s in _db.GroomingServices
                    on a.ServiceId equals s.ServiceId

                select new
                {
                    a.AppointmentId,
                    a.UserId,
                    a.PetId,
                    OwnerName = u.FullName,
                    Phone = u.ContactNumber,
                    p.PetName,
                    p.PetType,
                    p.PetSize,
                    p.Breed,
                    s.ServiceName,
                    a.BookingDate,
                    a.BookingTime,
                    a.BookingStatus,
                    a.ReferenceNumber,
                    a.PaymentVerifiedAt,
                    a.PaymentProofUrl,
                    a.AdminRemarks,
                    a.BookedPrice,

                    AddOnTotal = _db.AppointmentAddOns
                        .Where(x =>
                            x.AppointmentId == a.AppointmentId)
                        .Sum(x => (decimal?)x.BookedPrice) ?? 0
                }
            ).ToListAsync();

            var customers = await _db.Users
                .AsNoTracking()
                .Where(u => u.UserRole == Roles.PetOwner)
                .Select(u => new
                {
                    u.UserId,
                    u.FullName,
                    u.Email,
                    u.ContactNumber,
                    u.IsActive
                })
                .ToListAsync();

            var pets = await _db.Pets
                .AsNoTracking()
                .Where(p => !p.IsArchived)
                .Select(p => new
                {
                    p.PetId,
                    p.UserId,
                    p.PetName,
                    p.PetType,
                    p.Breed,
                    p.PetSize,
                    p.GroomingNotes
                })
                .ToListAsync();

            var services = await _db.GroomingServices
                .AsNoTracking()
                .Select(s => new
                {
                    s.ServiceId,
                    s.ServiceName,
                    s.ServiceType,
                    s.PetType,
                    s.IsActive
                })
                .ToListAsync();

            var prices = await _db.GroomingServicePrices
                .AsNoTracking()
                .Select(p => new
                {
                    p.ServiceId,
                    p.PetSize,
                    p.Price
                })
                .ToListAsync();

            return Json(new
            {
                groomers = await _db.Groomers.AsNoTracking().Where(g => g.IsActive)
                    .OrderBy(g => g.GroomerId).Select(g => new { id = g.GroomerId, name = g.Name }).ToListAsync(),
                bookings = bookings.Select(a => new
                {
                    id = a.AppointmentId.ToString(),
                    customerId = a.UserId.ToString(),
                    petId = a.PetId.ToString(),
                    ownerName = a.OwnerName,
                    phone = a.Phone,
                    petName = a.PetName,
                    species = a.PetType,
                    size = a.PetSize,
                    breed = a.Breed,
                    service = a.ServiceName,
                    date = a.BookingDate.ToString("yyyy-MM-dd"),
                    time = a.BookingDate.Date
                        .Add(a.BookingTime)
                        .ToString("hh:mm tt"),
                    status = a.BookingStatus,
                    receiptRef = a.ReferenceNumber,
                    paymentVerified = a.PaymentVerifiedAt.HasValue,
                    proofUrl = string.IsNullOrWhiteSpace(a.PaymentProofUrl)
                        ? null
                        : Url.Action(
                            nameof(GetPaymentProof),
                            new { appointmentId = a.AppointmentId }),
                    remarks = a.AdminRemarks ?? "",
                    totalAmount = a.BookedPrice.HasValue
                        ? a.BookedPrice.Value + a.AddOnTotal
                        : (decimal?)null
                }),

                customers = customers.Select(u => new
                {
                    id = u.UserId.ToString(),
                    name = u.FullName,
                    email = u.Email,
                    phone = u.ContactNumber,
                    active = u.IsActive,

                    pets = pets
                        .Where(p => p.UserId == u.UserId)
                        .Select(p => new
                        {
                            id = p.PetId.ToString(),
                            name = p.PetName,
                            species = p.PetType,
                            breed = p.Breed,
                            size = p.PetSize,
                            notes = p.GroomingNotes
                        })
                }),

                services = services.Select(s => new
                {
                    id = s.ServiceId.ToString(),
                    name = s.ServiceName,
                    serviceType = s.ServiceType,
                    petType = s.PetType,
                    active = s.IsActive,

                    prices = prices
                        .Where(p => p.ServiceId == s.ServiceId)
                        .ToDictionary(
                            p => p.PetSize,
                            p => p.Price)
                })
            });

        }
   

    }
}
