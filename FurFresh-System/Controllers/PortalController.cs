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
    }
}