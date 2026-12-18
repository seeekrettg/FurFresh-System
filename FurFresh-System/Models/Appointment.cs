using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

public class Appointment
{
    [Key]
    public int AppointmentId { get; set; } // PK

    [Required]
    public int UserId { get; set; } // FK

    public int PetId { get; set; } // FK

    public int ServiceId { get; set; } // FK

    public DateTime BookingDate { get; set; }

    public TimeSpan BookingTime { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal? BookedPrice { get; set; }

    [Required, StringLength(20)]
    public string BookingStatus { get; set; } = "Pending";

    [Required, StringLength(30)]
    public string ReferenceNumber { get; set; } = string.Empty;

    public string? PaymentProofUrl { get; set; }

    public string? AdminRemarks { get; set; }

    [StringLength(100)]
    public string? CancellationReason { get; set; }

    [StringLength(500)]
    public string? CancellationDetails { get; set; }

    public DateTime? CancelledAt { get; set; }

    [StringLength(500)]
    public string? RescheduleNote { get; set; }

    public DateTime? RescheduledAt { get; set; }

    [StringLength(500)]
    public string? SpecialNote { get; set; }

    public bool AgreedToPolicies { get; set; }

    public DateTime? PoliciesAcceptedAt { get; set; }

    public DateTime? PaymentVerifiedAt { get; set; }

    public int? PaymentVerifiedBy { get; set; }

}