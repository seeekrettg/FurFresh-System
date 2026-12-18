using System.ComponentModel.DataAnnotations;

namespace FurFresh_System.Models;

public class Groomer
{
    public int GroomerId { get; set; }

    [Required, MaxLength(60)]
    public string Name { get; set; } = "";
    public bool IsActive { get; set; } = true;
}
