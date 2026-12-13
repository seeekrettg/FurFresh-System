using System.ComponentModel.DataAnnotations;

namespace FurFresh_System.ViewModels
{
    public class PetViewModel
    {
        [Key]
        public int PetId { get; set; }

        // PK
        [Required (ErrorMessage = "Pet name is required.")]
        [StringLength(100)]
        public string PetName { get; set; } = "";

        [Required (ErrorMessage = "Breed is required.")]
        [StringLength(100)]
        public string PetBreed { get; set; } = "";

        [Required (ErrorMessage = "Size is required.")]
        [StringLength(20)]
        public string PetSize { get; set; } = "";
        [Required]

        [StringLength(500)]
        public string GroomingNotes { get; set; } = string.Empty;
    }
}
