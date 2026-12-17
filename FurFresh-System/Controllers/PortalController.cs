using Microsoft.AspNetCore.Mvc;

namespace FurFresh_System.Controllers
{
    public class PortalController : Controller
    {
        public IActionResult Index()
        {
            return RedirectToAction(nameof(Dashboard));
        }

        public IActionResult Dashboard()
        {
            return View();
        }

        public IActionResult Pets()
        {
            return View();
        }

        public IActionResult Profile()
        {
            return View();
        }

        public IActionResult Bookings()
        {
            return View();
        }

        public IActionResult BookAppointment()
        {
            return View();
        }

        public IActionResult User()
        {
            return View();
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult RescheduleBooking(string bookingId, string newDate, string newTimeSlot, string? note)
        {
            if (string.IsNullOrWhiteSpace(bookingId) ||
                string.IsNullOrWhiteSpace(newTimeSlot) ||
                !DateTime.TryParse(newDate, out var parsedDate))
            {
                return RedirectToAction(nameof(Bookings));
            }

            TempData["RsId"] = bookingId;
            TempData["RsDate"] = parsedDate.ToString("dddd, MMM d, yyyy", System.Globalization.CultureInfo.GetCultureInfo("en-US"));
            TempData["RsTime"] = newTimeSlot;

            return RedirectToAction(nameof(Bookings));
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public IActionResult CancelBooking(string bookingId, string? reason, string? details)
        {
            if (string.IsNullOrWhiteSpace(bookingId))
            {
                return RedirectToAction(nameof(Bookings));
            }

            TempData["CxId"] = bookingId;
            TempData["CxReason"] = reason ?? "";

            return RedirectToAction(nameof(Bookings));
        }
    }
}