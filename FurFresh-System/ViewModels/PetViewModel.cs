using System.ComponentModel.DataAnnotations;

namespace FurFresh_System.ViewModels
{
    public class PetViewModel : IValidatableObject
    {
        [Key]
        public int PetId { get; set; }

        [Required(ErrorMessage = "Pet name is required.")]
        [StringLength(100)]
        public string PetName { get; set; } = "";

        [Required(ErrorMessage = "Pet type is required.")]
        [RegularExpression(@"^(Dog|Cat)$",
            ErrorMessage = "Please select Dog or Cat.")]
        public string PetType { get; set; } = "";

        [Required(ErrorMessage = "Breed is required.")]
        [StringLength(100)]
        public string PetBreed { get; set; } = "";

        [Required(ErrorMessage = "Size is required.")]
        [RegularExpression(@"^(Small|Medium|Large|XL|XXL)$",
            ErrorMessage = "Please select a valid size.")]
        public string PetSize { get; set; } = "";

        [StringLength(500)]
        public string? GroomingNotes { get; set; }

        public IEnumerable<ValidationResult> Validate(
            ValidationContext validationContext)
        {
            if (PetType == "Cat" &&
                (PetSize == "XL" || PetSize == "XXL"))
            {
                yield return new ValidationResult(
                    "Cats can only have Small, Medium, or Large sizes.",
                    new[] { nameof(PetSize) });
            }
        }
    }
}