using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace FurFresh_System.Models
{
    public class Pet
    {
        [Key]
        public int PetId { get; set; } 

        public int UserId { get; set; } // Foreign key to the User table
        public User? User { get; set; } // Navigation property to the User

        [Required, StringLength(maximumLength: 100)]
        public string PetName { get; set; } = "";

        [Required, StringLength(maximumLength: 100)]
        public string Breed { get; set; } = "";

        [Required, StringLength(maximumLength: 100)]        
        public int PetSize { get; set; }

        [Required, StringLength(maximumLength: 100)]
        public string VaccinationStatus { get; set; } = "";

        public string? Notes { get; set; } = "";

        public bool IsArchived { get; set; } = false;  
    }
}

