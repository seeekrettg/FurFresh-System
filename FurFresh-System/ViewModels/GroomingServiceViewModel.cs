using System.ComponentModel.DataAnnotations;

namespace FurFresh_System.ViewModels
{
    public class GroomingServiceViewModel
    {
        public int ServiceId { get; set; }

        [Required(ErrorMessage = "Service name is required.")]
        [StringLength(100)]
        public string ServiceName { get; set; } = "";

        [Required(ErrorMessage = "Service fee is required.")]
        [Range(typeof(decimal), "0.01", "99999999.99",
            ErrorMessage = "Enter a valid service fee.")]
        public decimal ServiceFee { get; set; }

        public bool IsActive { get; set; } = true;
    }
}