using System.ComponentModel.DataAnnotations;

public class Appointment
{
    [Key]
    public int AppointmentId { get; set; }

    
    [Required]
    public string UserId { get; set; } = string.Empty;   
    public ApplicationUser? User { get; set; }            

    public int PetId { get; set; }
    public Pet? Pet { get; set; }

    public int ServiceId { get; set; }
    public GroomingService? Service { get; set; }

    public DateTime BookingDate { get; set; }
    public TimeSpan BookingTime { get; set; }

    [Required, StringLength(20)]
    public string BookingStatus { get; set; } = "Pending";  

    [Required, StringLength(30)]
    public string ReferenceNumber { get; set; } = string.Empty;

    public string? PaymentProofUrl { get; set; }  
    public string? AdminRemarks { get; set; }
}