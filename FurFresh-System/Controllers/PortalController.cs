using Microsoft.AspNetCore.Mvc;

namespace FurFresh_System.Controllers
{
    public class PortalController : Controller
    {
        public IActionResult Index() => RedirectToAction(nameof(Dashboard));

        public IActionResult Dashboard() => View();

        public IActionResult Pets() => View();

        public IActionResult User() => View();

        public IActionResult Profile() => View("User");

        public IActionResult Bookings() => View();

        public IActionResult BookAppointment() => View();
    }
}