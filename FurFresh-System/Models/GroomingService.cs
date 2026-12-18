using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

public class GroomingService
{
    [Key]
    public int ServiceId { get; set; }

    [Required]
    [StringLength(100)]
    public string ServiceName { get; set; } = "";

    // Distinguishes grooming packages from add-ons
    [Required]
    [StringLength(20)]
    [RegularExpression(@"^(Package|AddOn)$",
        ErrorMessage = "Invalid service type.")]
    public string ServiceType { get; set; } = "Package";

    // Identifies applicable pet types
    [Required]
    [StringLength(10)]
    [RegularExpression(@"^(Dog|Cat|Both)$",
        ErrorMessage = "Invalid pet type.")]
    public string PetType { get; set; } = "";

    [Column(TypeName = "decimal(10,2)")]
    public decimal ServiceFee { get; set; }

    public bool IsActive { get; set; } = true;

    // Appointment relationship
    public ICollection<Appointment> Appointments
    { get; set; } = new List<Appointment>();

    // Size-based pricing relationship
    public ICollection<GroomingServicePrice> Prices
    { get; set; } = new List<GroomingServicePrice>();
}