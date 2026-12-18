using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace FurFresh_System.ViewModels
{
    public class AppointmentViewModel
    {
        [Range(1, int.MaxValue)]
        public int PetId { get; set; }

        [Range(1, int.MaxValue)]
        public int ServiceId { get; set; }

        public List<int> AddOnIds { get; set; } = new();

        [Required]
        public DateTime? BookingDate { get; set; }

        [Required]
        public TimeSpan? BookingTime { get; set; }

        [Required(ErrorMessage = "Enter your payment reference number.")]
        [StringLength(30)]
        public string ReferenceNumber { get; set; } = "";

        public IFormFile? PaymentProof { get; set; }

        [StringLength(500, ErrorMessage = "Special notes cannot exceed 500 characters.")]
        public string? SpecialNote { get; set; }

        public bool AgreeToPolicies { get; set; }
    }
}