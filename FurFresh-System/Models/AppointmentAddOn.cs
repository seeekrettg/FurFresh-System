using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FurFresh_System.Models
{
    public class AppointmentAddOn
    {
        [Key]
        public int AppointmentAddOnId { get; set; }

        // Appointment relationship
        public int AppointmentId { get; set; }

        [ForeignKey(nameof(AppointmentId))]
        public Appointment? Appointment { get; set; }

        // Grooming service relationship
        public int ServiceId { get; set; }

        [ForeignKey(nameof(ServiceId))]
        public GroomingService? GroomingService { get; set; }

        // Preserve the original add-on name
        [Required]
        [StringLength(100)]
        public string AddOnName { get; set; } = "";

        // Preserve the original booked price
        [Column(TypeName = "decimal(10,2)")]
        [Range(typeof(decimal), "0.01", "99999999.99")]
        public decimal BookedPrice { get; set; }
    }
}