using System.ComponentModel.DataAnnotations;

namespace FurFresh_System.ViewModels
{
    public class UserViewModel
    {
        public int UserId { get; set; }

        [Required(ErrorMessage = "Full name is required.")]
        [StringLength(100)]
        [Display(Name = "Full Name")]
        public string FullName { get; set; } = "";

        [Required(ErrorMessage = "Email is required.")]
        [EmailAddress(ErrorMessage = "Invalid email address.")]
        [StringLength(150)]
        public string Email { get; set; } = "";

        [Required(ErrorMessage = "Phone number is required.")]
        [RegularExpression(
            @"^(09|\+639)\d{9}$",
            ErrorMessage = "Enter a valid Philippine phone number.")]
        [Display(Name = "Phone Number")]
        public string ContactNumber { get; set; } = "";
    }
}