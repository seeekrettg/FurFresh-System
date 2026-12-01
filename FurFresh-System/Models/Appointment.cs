using System.ComponentModel.DataAnnotations;

public class Appointment
{
    [Key]
    public int AppointmentId { get; set; }          // PK

    [Required]
    public string UserId { get; set; } = string.Empty;   // FK

    public int PetId { get; set; }                  // FK

    public int ServiceId { get; set; }              // FK

    public DateTime BookingDate { get; set; }

    public TimeSpan BookingTime { get; set; }

    [Required, StringLength(20)]
    public string BookingStatus { get; set; } = "Pending";

    [Required, StringLength(30)]
    public string ReferenceNumber { get; set; } = string.Empty;

    public string? PaymentProofUrl { get; set; }

    public string? AdminRemarks { get; set; }
}