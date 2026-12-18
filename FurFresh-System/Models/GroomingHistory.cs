using System.ComponentModel.DataAnnotations;

namespace FurFresh_System.Models
{
    public class GroomingHistory
    {
        [Key]
        public int GroomingHistoryId { get; set; }

        public int AppointmentId { get; set; }

        public int PetId { get; set; }
        public Pet? Pet { get; set; }

        public int ServiceId { get; set; }
        public GroomingService? Service { get; set; }

        public DateTime SessionDate { get; set; }

        [Required, StringLength(20)]
        public string Status { get; set; } = "Completed";

        [StringLength(500)]
        public string? StaffNotes { get; set; }
    }
}   