using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

public class GroomingServicePrice
{
    [Key]
    public int PriceId { get; set; }

    public int ServiceId { get; set; }

    [ForeignKey(nameof(ServiceId))]
    public GroomingService? GroomingService { get; set; }

    [Required, StringLength(20)]
    [RegularExpression(@"^(Small|Medium|Large|XL|XXL)$")]
    public string PetSize { get; set; } = "";

    [Column(TypeName = "decimal(10,2)")]
    [Range(typeof(decimal), "0.01", "99999999.99")]
    public decimal Price { get; set; }
}