using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

public class GroomingService
{
	[Key]
	public int ServiceId { get; set; }

	[Required, StringLength(100)]
	public string ServiceName { get; set; } = string.Empty;

	[Column(TypeName = "decimal(10,2)")]
	public decimal ServiceFee { get; set; }

	public bool IsActive { get; set; } = true;   // is the service currently available

	public ICollection<Appointment> Appointments { get; set; } = new List<Appointment>();
}